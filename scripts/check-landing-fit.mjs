/**
 * Playwright check: landing page fits viewport with no vertical scroll on desktop sizes.
 */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = 3027;
const BASE = `http://127.0.0.1:${PORT}`;
const SIZES = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x800', width: 1280, height: 800 },
];

async function waitForServer(url, attempts = 60) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 200) {
        // Ensure landing CSS is reachable (avoid stale next process on the port)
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

const server = spawn('npx', ['next', 'start', '-p', String(PORT), '-H', '127.0.0.1'], {
  cwd: process.cwd(),
  stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env },
});

let serverLog = '';
server.stdout.on('data', (d) => {
  serverLog += d.toString();
});
server.stderr.on('data', (d) => {
  serverLog += d.toString();
});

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
    await page.waitForSelector('.landing-sx');
    const metrics = await page.evaluate(() => {
      const root = document.documentElement;
      const landing = document.querySelector('.landing-sx');
      const main = document.querySelector('.sx-main');
      const list = document.querySelector('.sx-list');
      const cols = document.querySelector('.sx-chain-cols');
      const bg = landing ? getComputedStyle(landing).backgroundColor : '';
      const colsDir = cols ? getComputedStyle(cols).flexDirection : '';
      return {
        scrollHeight: root.scrollHeight,
        clientHeight: root.clientHeight,
        innerHeight: window.innerHeight,
        bodyScrollHeight: document.body.scrollHeight,
        mainOverflow: main ? main.scrollHeight - main.clientHeight : null,
        listOverflow: list ? list.scrollHeight - list.clientHeight : null,
        bg,
        colsDir,
      };
    });
    const fits =
      metrics.scrollHeight <= metrics.innerHeight + 1 &&
      (metrics.mainOverflow ?? 0) <= 0 &&
      (metrics.listOverflow ?? 0) <= 0 &&
      metrics.bg === 'rgb(0, 0, 0)' &&
      metrics.colsDir === 'row';
    const shot = `/opt/cursor/artifacts/landing-fit-${size.name}.png`;
    await page.screenshot({ path: shot, fullPage: false });
    results.push({ ...size, ...metrics, fits, shot });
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
  console.error('NO-SCROLL CHECK FAILED', failed);
  process.exit(1);
}
console.log('NO-SCROLL CHECK PASSED');
process.exit(0);
