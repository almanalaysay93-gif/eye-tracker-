// Captures 1440/390 x EN/FIL x routes and hashes tokens.css for TOKEN_SNAPSHOT.md.
// Usage: node scripts/snapshot.mjs <label> [siteUrl]
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const label = process.argv[2] ?? 'phase3';
const site = process.argv[3] ?? 'http://localhost:4319';
const dir = `.buildme/snapshots/${label}`;
mkdirSync(dir, { recursive: true });
const exe = process.env.CHROME_PATH ?? process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe';
const b = await chromium.launch({ executablePath: exe });
const files = [];
for (const w of [1440, 390]) for (const lang of ['en', 'fil']) for (const route of ['/', '/refer', '/thank-you']) {
  const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 }, reducedMotion: 'reduce' });
  await ctx.addInitScript((l) => localStorage.setItem('share_eye_lang', l), lang);
  const p = await ctx.newPage();
  await p.goto(site + route); await p.waitForSelector('h1'); await p.waitForTimeout(700);
  const name = `${w}-${lang}-${route === '/' ? 'home' : route.slice(1)}.png`;
  await p.screenshot({ path: `${dir}/${name}`, fullPage: route !== '/' });
  files.push({ name, lang: await p.evaluate(() => document.documentElement.lang), h1: await p.locator('h1').first().innerText() });
  await ctx.close();
}
await b.close();
const tokens = readFileSync('src/styles/tokens.css', 'utf8');
const vars = [...tokens.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]);
const summary = { label, tokensSha256: createHash('sha256').update(tokens).digest('hex'), tokenCount: vars.length, files };
writeFileSync(`${dir}/summary.json`, JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, files: files.map((f) => `${f.name} lang=${f.lang} h1=${f.h1.slice(0, 40)}`) }, null, 1));
