// Renders every screen of the web build at many phone and tablet sizes, fails on
// horizontal overflow or controls pushed off screen, and saves screenshots.
// Usage: node scripts/web-layout-check.mjs http://localhost:8088 out-dir
import { chromium } from 'playwright';
import fs from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:8088';
const out = process.argv[3] ?? 'layout-shots';
fs.mkdirSync(out, { recursive: true });

const VIEWPORTS = [
  ['iphone-se', 320, 568],
  ['iphone-8', 375, 667],
  ['iphone-15', 393, 852],
  ['iphone-pro-max', 440, 956],
  ['android-small', 360, 640],
  ['android-pixel', 412, 915],
  ['foldable', 673, 841],
  ['ipad-mini', 744, 1133],
  ['ipad-pro-13', 1032, 1376],
];
const SHOTS = ['onboarding', 'snooze', 'goal', 'time', 'pick', 'plan', 'try', 'permissions', 'home', 'locked', 'edit', 'mission', 'squats', 'scan', 'success', 'paywall', 'onboarding-paywall', 'free', 'settings'];

const browser = await chromium.launch();
const problems = [];
for (const [name, width, height] of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true, isMobile: width < 700 });
  page.on('pageerror', (e) => problems.push(`${name}: page error ${e.message}`));
  for (const shot of SHOTS) {
    await page.goto(`${base}/?shot=${shot}`);
    await page.waitForTimeout(700);
    const r = await page.evaluate(() => {
      const vw = window.innerWidth;
      const doc = document.scrollingElement;
      const off = [];
      for (const el of document.querySelectorAll('[role="button"],[data-testid],div[dir="auto"]')) {
        const b = el.getBoundingClientRect();
        if (b.width === 0 || b.height === 0) continue;
        if (b.right > vw + 1 || b.left < -1) off.push(`${el.getAttribute('data-testid') ?? el.textContent?.slice(0, 30)} (${Math.round(b.left)}..${Math.round(b.right)})`);
      }
      const text = document.body.innerText;
      return { overflowX: doc.scrollWidth > vw + 1, off: off.slice(0, 5), empty: text.trim().length < 10 };
    });
    if (r.overflowX) problems.push(`${name} ${shot}: horizontal overflow`);
    if (r.off.length) problems.push(`${name} ${shot}: off-screen: ${r.off.join(', ')}`);
    if (r.empty) problems.push(`${name} ${shot}: blank screen`);
    await page.screenshot({ path: `${out}/${name}__${shot}.png` });
  }
  await page.close();
}
await browser.close();
fs.writeFileSync(`${out}/report.txt`, problems.length ? problems.join('\n') : 'All screens fit on all sizes.');
console.log(problems.length ? problems.join('\n') : 'All screens fit on all sizes.');
process.exit(problems.length ? 1 : 0);
