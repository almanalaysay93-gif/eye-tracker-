// v1.3 visual QA: every page at 1440x900 and 390x844, plus /refer, /thank-you and a mid-turn frame.
// Usage: node scripts/shots-v13.mjs [siteUrl]
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
const site = process.argv[2] ?? 'http://localhost:4330/eye-tracker-';
const dir = 'reports/v13';
mkdirSync(dir, { recursive: true });
const exe = process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe';
const b = await chromium.launch({ executablePath: exe });
const errors = [];
for (const [w, h, tag] of [[1440, 900, 'd1440'], [390, 844, 'm390']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`${tag}: ${m.text()}`); });
  p.on('pageerror', (e) => errors.push(`${tag}: ${e.message}`));
  await p.goto(site + '/'); await p.waitForSelector('.share-hardcover'); await p.waitForTimeout(900);
  await p.screenshot({ path: `${dir}/${tag}-cover.png` });
  await p.click('.share-hardcover'); await p.waitForTimeout(1300);
  const n = await p.locator('.share-spread').count();
  for (let i = 0; i < n; i++) {
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${dir}/${tag}-spread-${i + 1}.png` });
    if (i === 1) {
      await p.click('button[aria-label="Next page"]');
      await p.waitForTimeout(380);
      await p.screenshot({ path: `${dir}/${tag}-turn-mid.png` });
      await p.waitForTimeout(900);
      continue;
    }
    if (i < n - 1) { await p.click('button[aria-label="Next page"]'); await p.waitForTimeout(1000); }
  }
  for (const route of ['/refer', '/thank-you']) {
    await p.goto(site + route); await p.waitForSelector('h1'); await p.waitForTimeout(700);
    await p.screenshot({ path: `${dir}/${tag}-${route.slice(1)}.png`, fullPage: true });
  }
  await ctx.close();
}
await b.close();
console.log(JSON.stringify({ consoleErrors: errors }, null, 1));
