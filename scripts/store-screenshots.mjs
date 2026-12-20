// Builds App Store and Google Play screenshots from the web preview of the real app screens.
// Usage: node scripts/store-screenshots.mjs http://localhost:8088 out-dir
import { chromium } from 'playwright';
import fs from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:8088';
const out = process.argv[3] ?? 'store-shots';
fs.mkdirSync(out, { recursive: true });

const FRAMES = [
  ['mission', 'Your snooze just got fired', 'Do push-ups to turn off your alarm'],
  ['squats', 'Every rep counts. Literally', 'Your phone counts each rep on-device'],
  ['mission', 'Pick your wake-up mission', 'Push-ups, squats, jumping jacks or Random', 'onb'],
  ['scan', 'Scan it to stop it', 'Stick a code in the bathroom. Walk there.'],
  ['success', 'Send proof to your squad', 'A proof card with time, reps and streak'],
  ['home', 'Private. No account. No ads', 'Reps counted on your phone, never recorded'],
];

// [folder, CSS width, CSS height, scale, phone width in CSS px, phone CSS viewport]
const TARGETS = [
  ['ios-6.9in-1320x2868', 440, 956, 3, 330, [393, 852]],
  ['ipad-13in-2064x2752', 1032, 1376, 2, 520, [744, 1133]],
  ['android-phone-1080x1920', 360, 640, 3, 220, [393, 852]],
  ['android-tablet-1600x2560', 800, 1280, 2, 470, [744, 1133]],
];

const page = (shotUrl, head, sub, phoneW, [vw, vh], W, H) => {
  const scale = phoneW / vw;
  const phoneH = vh * scale;
  const headSize = Math.round(W * (W > 700 ? 0.062 : 0.085));
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;font-family:Inter,system-ui,sans-serif;background:#0B1020;color:#FFF7EE}
  .bg{position:absolute;inset:0;background:radial-gradient(120% 60% at 50% 100%, rgba(255,107,44,.55), rgba(255,181,71,.15) 45%, rgba(11,16,32,0) 70%)}
  .txt{position:absolute;top:${Math.round(H * 0.045)}px;left:6%;right:6%;text-align:center}
  h1{font-size:${headSize}px;line-height:1.08;margin:0;font-weight:800;letter-spacing:-0.02em}
  p{font-size:${Math.round(headSize * 0.42)}px;margin:${Math.round(headSize * 0.3)}px 0 0;color:#FFB547;font-weight:600}
  .phone{position:absolute;left:50%;bottom:${-Math.round(phoneH * 0.06)}px;transform:translateX(-50%);width:${phoneW + 16}px;height:${phoneH + 16}px;border-radius:${Math.round(phoneW * 0.14)}px;background:#05070f;padding:8px;box-sizing:border-box;box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 0 2px #2A3352}
  .screen{width:${phoneW}px;height:${phoneH}px;border-radius:${Math.round(phoneW * 0.12)}px;overflow:hidden;position:relative}
  iframe{border:0;width:${vw}px;height:${vh}px;transform:scale(${scale});transform-origin:0 0;position:absolute;top:0;left:0}
  </style></head><body><div class="bg"></div><div class="txt"><h1>${head}</h1><p>${sub}</p></div>
  <div class="phone"><div class="screen"><iframe src="${shotUrl}"></iframe></div></div></body></html>`;
};

const browser = await chromium.launch();
for (const [folder, W, H, dpr, phoneW, vp] of TARGETS) {
  fs.mkdirSync(`${out}/${folder}`, { recursive: true });
  const p = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
  let i = 1;
  for (const [shot, head, sub, kind] of FRAMES) {
    const shotUrl = kind === 'onb' ? `${base}/?shot=pick` : `${base}/?shot=${shot}`;
    await p.setContent(page(shotUrl, head, sub, phoneW, vp, W, H), { waitUntil: 'load' });
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${out}/${folder}/${String(i).padStart(2, '0')}-${shot}.png` });
    i++;
  }
  await p.close();
}

// Google Play feature graphic 1024x500, landing hero and social card
const extra = await browser.newPage({ viewport: { width: 1024, height: 500 } });
await extra.setContent(`<!doctype html><html><body style="margin:0;width:1024px;height:500px;overflow:hidden;background:#0B1020;font-family:Inter,system-ui,sans-serif;color:#FFF7EE;position:relative">
<div style="position:absolute;inset:0;background:radial-gradient(90% 70% at 75% 110%, rgba(255,107,44,.7), rgba(255,181,71,.15) 50%, rgba(11,16,32,0) 75%)"></div>
<div style="position:absolute;left:70px;top:120px;width:520px">
<div style="font-size:30px;font-weight:800;color:#FFB547;letter-spacing:.02em">RISEREP</div>
<div style="font-size:58px;font-weight:800;line-height:1.05;margin-top:12px">Do push-ups to turn off your alarm.</div></div>
<div style="position:absolute;right:90px;top:60px;width:230px;height:500px;border-radius:34px;background:#05070f;padding:7px;box-sizing:border-box;box-shadow:0 0 0 2px #2A3352">
<div style="width:216px;height:486px;border-radius:28px;overflow:hidden;position:relative"><iframe src="${base}/?shot=mission" style="border:0;width:393px;height:884px;transform:scale(.55);transform-origin:0 0"></iframe></div></div>
</body></html>`, { waitUntil: 'load' });
await extra.waitForTimeout(1200);
fs.mkdirSync(`${out}/google-play`, { recursive: true });
await extra.screenshot({ path: `${out}/google-play/feature-graphic-1024x500.png` });
await extra.close();

const hero = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
await hero.goto(`${base}/?shot=mission`);
await hero.waitForTimeout(1200);
fs.mkdirSync(`${out}/landing`, { recursive: true });
await hero.screenshot({ path: `${out}/landing/hero.png` });
await hero.close();

const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await og.setContent(`<!doctype html><html><body style="margin:0;width:1200px;height:630px;overflow:hidden;background:#0B1020;font-family:Inter,system-ui,sans-serif;color:#FFF7EE;position:relative">
<div style="position:absolute;inset:0;background:radial-gradient(80% 70% at 50% 120%, rgba(255,107,44,.75), rgba(255,181,71,.2) 50%, rgba(11,16,32,0) 75%)"></div>
<div style="position:absolute;left:0;right:0;top:170px;text-align:center"><div style="font-size:34px;font-weight:800;color:#FFB547">RISEREP</div>
<div style="font-size:76px;font-weight:800;line-height:1.05;margin-top:14px">Your snooze button<br>just got fired.</div></div></body></html>`);
await og.screenshot({ path: `${out}/landing/og.png` });
await browser.close();
console.log('done');
