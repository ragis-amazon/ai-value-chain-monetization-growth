/**
 * Playwright check: landing never clips with overflow:hidden; row 06 is always reachable.
 * Prefer no-scroll at taller MacBook sizes; 1280x680 may scroll.
 */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = 3027;
const BASE = `http://127.0.0.1:${PORT}`;

/**
 * expectNoScroll: all six module rows must fit at 1440x900 and 1280x800.
 * Shorter MacBook heights may scroll after section breathing-room spacing.
 */
const SIZES = [
  { name: '1440x900', width: 1440, height: 900, expectNoScroll: true },
  { name: '1280x800', width: 1280, height: 800, expectNoScroll: true },
  { name: '1470x830', width: 1470, height: 830, expectNoScroll: false },
  { name: '1440x780', width: 1440, height: 780, expectNoScroll: false },
  { name: '1280x680', width: 1280, height: 680, expectNoScroll: false },
];

async function waitForServer(url, attempts = 60) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 200) {
        const html = await res.text();
        const cssMatch = html.match(/\/_next\/static\/chunks\/[^"]+\.css/g) || [];
        for (const href of cssMatch) {
          const cssRes = await fetch(new URL(href, url).href);
          if (!cssRes.ok) throw new Error(`CSS ${href} -> ${cssRes.status}`);
        }
        return;
      }
    } catch {
      /* retry */
    }
    await sleep(500);
  }
  throw new Error(`Server not ready at ${url}`);
}

function overflowClips(value) {
  return value === 'hidden' || value === 'clip';
}

const server = spawn('npx', ['next', 'start', '-p', String(PORT), '-H', '127.0.0.1'], {
  cwd: process.cwd(),
  stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env },
});

server.stdout.on('data', () => {});
server.stderr.on('data', () => {});

const results = [];

try {
  await waitForServer(BASE);
  mkdirSync('/opt/cursor/artifacts', { recursive: true });

  const browser = await chromium.launch({ headless: true });
  for (const size of SIZES) {
    const page = await browser.newPage({
      viewport: { width: size.width, height: size.height },
    });
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-row="physical-ai"]');

    const metrics = await page.evaluate(() => {
      const root = document.documentElement;
      const body = document.body;
      const landing = document.querySelector('.landing-sx');
      const main = document.querySelector('.sx-main');
      const list = document.querySelector('.sx-list');
      const row06 = document.querySelector('[data-row="physical-ai"]');
      const cols = document.querySelector('.sx-chain-cols');

      const stylesOf = (el) => {
        if (!el) return null;
        const s = getComputedStyle(el);
        return {
          overflow: s.overflow,
          overflowX: s.overflowX,
          overflowY: s.overflowY,
          height: s.height,
          maxHeight: s.maxHeight,
        };
      };

      const rowRect = row06 ? row06.getBoundingClientRect() : null;
      const visibleWithoutScroll =
        !!rowRect &&
        rowRect.top >= -1 &&
        rowRect.bottom <= window.innerHeight + 1;

      return {
        scrollHeight: root.scrollHeight,
        clientHeight: root.clientHeight,
        innerHeight: window.innerHeight,
        bodyScrollHeight: body.scrollHeight,
        bg: landing ? getComputedStyle(landing).backgroundColor : '',
        colsDir: cols ? getComputedStyle(cols).flexDirection : '',
        landingStyles: stylesOf(landing),
        mainStyles: stylesOf(main),
        listStyles: stylesOf(list),
        htmlStyles: stylesOf(root),
        bodyStyles: stylesOf(body),
        row06: rowRect
          ? {
              top: Math.round(rowRect.top),
              bottom: Math.round(rowRect.bottom),
              height: Math.round(rowRect.height),
            }
          : null,
        visibleWithoutScroll,
      };
    });

    // Ensure no overflow:hidden / clip traps content on landing surfaces
    const clipSuspects = [];
    for (const [name, st] of Object.entries({
      landing: metrics.landingStyles,
      main: metrics.mainStyles,
      list: metrics.listStyles,
    })) {
      if (!st) continue;
      if (overflowClips(st.overflowY) || overflowClips(st.overflow)) {
        clipSuspects.push(`${name}.overflowY=${st.overflowY || st.overflow}`);
      }
      if (st.maxHeight && st.maxHeight !== 'none' && /dvh|vh|px/.test(st.maxHeight)) {
        // fixed max-height that equals viewport can clip; flag 100dvh-style traps
        if (st.maxHeight.includes('100') || st.height.includes('100')) {
          clipSuspects.push(`${name}.maxHeight=${st.maxHeight}`);
        }
      }
    }

    let visibleAfterScroll = metrics.visibleWithoutScroll;
    if (!visibleAfterScroll) {
      await page.evaluate(() => {
        const row = document.querySelector('[data-row="physical-ai"]');
        row?.scrollIntoView({ block: 'end', inline: 'nearest' });
      });
      await sleep(50);
      visibleAfterScroll = await page.evaluate(() => {
        const row = document.querySelector('[data-row="physical-ai"]');
        if (!row) return false;
        const r = row.getBoundingClientRect();
        return r.top < window.innerHeight && r.bottom > 0 && r.bottom <= window.innerHeight + 2;
      });
    }

    const noScroll = metrics.scrollHeight <= metrics.innerHeight + 2;
    const fitsNoScroll = !size.expectNoScroll || noScroll;
    const noClipping = clipSuspects.length === 0;
    const ok =
      metrics.bg === 'rgb(0, 0, 0)' &&
      metrics.colsDir === 'row' &&
      noClipping &&
      visibleAfterScroll &&
      fitsNoScroll;

    const shot = `/opt/cursor/artifacts/landing-fit-${size.name}.png`;
    await page.screenshot({ path: shot, fullPage: false });

    results.push({
      ...size,
      scrollHeight: metrics.scrollHeight,
      innerHeight: metrics.innerHeight,
      noScroll,
      expectNoScroll: size.expectNoScroll,
      visibleWithoutScroll: metrics.visibleWithoutScroll,
      visibleAfterScroll,
      clipSuspects,
      noClipping,
      row06: metrics.row06,
      fits: ok,
      shot,
    });
    await page.close();
  }
  await browser.close();
} finally {
  server.kill('SIGTERM');
  try {
    server.kill('SIGKILL');
  } catch {
    /* already gone */
  }
}

writeFileSync(
  '/opt/cursor/artifacts/landing-fit-metrics.json',
  JSON.stringify(results, null, 2)
);

console.log(JSON.stringify(results, null, 2));

const failed = results.filter((r) => !r.fits);
if (failed.length) {
  console.error('LANDING FIT CHECK FAILED', failed);
  process.exit(1);
}
console.log('LANDING FIT CHECK PASSED');
process.exit(0);
