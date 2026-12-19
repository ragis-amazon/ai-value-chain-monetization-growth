/**
 * Playwright check: landing page fits viewport with no vertical scroll on desktop sizes.
 */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = 3017;
const BASE = `http://127.0.0.1:${PORT}`;
const SIZES = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x800', width: 1280, height: 800 },
];

async function waitForServer(url, attempts = 60) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 200) return;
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
      const prevOverflow = landing ? landing.style.overflow : '';
      if (landing) landing.style.overflow = 'visible';
      // Force reflow after unlocking overflow so clipped content can expand
      void root.offsetHeight;
      const contentBottom = landing
        ? Math.ceil(landing.getBoundingClientRect().bottom + window.scrollY)
        : root.scrollHeight;
      const footer = document.querySelector('.sx-footer');
      const footerBottom = footer
        ? Math.ceil(footer.getBoundingClientRect().bottom + window.scrollY)
        : contentBottom;
      if (landing) landing.style.overflow = prevOverflow;
      return {
        scrollHeight: root.scrollHeight,
        clientHeight: root.clientHeight,
        innerHeight: window.innerHeight,
        bodyScrollHeight: document.body.scrollHeight,
        contentBottom,
        footerBottom,
      };
    });
    const fits =
      metrics.scrollHeight <= metrics.innerHeight + 1 &&
      metrics.footerBottom <= metrics.innerHeight + 1;
    const shot = `/opt/cursor/artifacts/landing-fit-${size.name}.png`;
    await page.screenshot({ path: shot, fullPage: false });
    results.push({ ...size, ...metrics, fits, shot });
    await page.close();
  }
  await browser.close();
} finally {
  server.kill('SIGTERM');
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
