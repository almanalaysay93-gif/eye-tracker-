import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
const out = process.argv[2];
for (const [w,h] of [[1440,900],[390,844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  for (const r of ['', 'refer']) {
    await p.goto('http://localhost:4186/eye-tracker-/' + r, { waitUntil: 'networkidle' });
    await p.waitForTimeout(800);
    const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.screenshot({ path: `${out}/seals-${r||'home'}-${w}.png`, clip: { x:0, y:0, width:w, height: r ? 380 : 120 } });
    console.log(w, r||'home', 'overflowX', o);
  }
}
await b.close();
