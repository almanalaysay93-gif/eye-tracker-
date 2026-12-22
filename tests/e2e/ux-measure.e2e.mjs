// UX measurements: interactive targets < 44px, horizontal overflow, clipped text, rail controls.
import { chromium } from 'playwright-core';
const base = process.argv[2] ?? 'http://localhost:4319';
const exe = process.env.CHROME_PATH ?? process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe';
const b = await chromium.launch({ executablePath: exe });
const report = [];
for (const w of [1440, 390]) for (const route of ['/', '/refer', '/thank-you', '/nope']) {
  const p = await b.newPage({ viewport: { width: w, height: w > 500 ? 900 : 844 }, reducedMotion: 'reduce' });
  await p.goto(base + route); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => {
    const vis = (e) => { const s = getComputedStyle(e); const rc = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && rc.width > 0 && rc.height > 0 && !e.closest('[aria-hidden="true"]'); };
    const els = [...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(vis);
    const small = els.filter((e) => { const rc = e.getBoundingClientRect(); if (e.type === 'checkbox') return false; return rc.height < 44 || rc.width < 44; })
      .map((e) => `${e.tagName.toLowerCase()}.${(e.className || '').toString().split(' ')[0]} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)} "${(e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 24)}"`);
    const clipped = els.filter((e) => e.scrollWidth > e.clientWidth + 1 && e.tagName !== 'INPUT' && !['auto', 'scroll'].includes(getComputedStyle(e).overflowX)).map((e) => `${(e.className || '').toString().split(' ')[0]} "${(e.innerText || '').trim().slice(0, 24)}"`);
    const rail = document.querySelector('.share-chapter-rail, [class*="rail"]');
    const railControls = rail ? [...rail.querySelectorAll('button,a')].filter(vis).length : null;
    return { count: els.length, small, clipped, overflowX: document.documentElement.scrollWidth > innerWidth, h1: document.querySelectorAll('h1').length, railControls, lang: document.documentElement.lang };
  });
  report.push({ w, route, ...r });
  await p.close();
}
await b.close();
console.log(JSON.stringify(report, null, 1));
