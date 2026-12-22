// UX law probes: header control count, filled primary CTA count, mobile rail controls,
// language switch latency, submit indicator latency, DOM order on /refer.
import { chromium } from 'playwright-core';
const base = process.argv[2] ?? 'http://localhost:4319';
const exe = process.env.CHROME_PATH ?? process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe';
const b = await chromium.launch({ executablePath: exe });
const out = {};
for (const w of [1440, 390]) {
  for (const route of ['/', '/refer', '/thank-you']) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
    await p.goto(base + route); await p.waitForTimeout(1000);
    out[`${w}${route}`] = await p.evaluate(() => {
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0; };
      const header = document.querySelector('header, .share-topbar');
      const headerControls = header ? [...header.querySelectorAll('a,button')].filter(vis).length : 0;
      const filled = [...document.querySelectorAll('.share-btn--primary, .share-spread__primary-cta, .share-confirm__call')].filter(vis).length;
      const rail = document.querySelector('.share-rail__inner');
      const railControls = rail ? [...rail.querySelectorAll(':scope > button, :scope > div > button, :scope > a')].filter(vis).length : null;
      const folio = document.querySelector('.share-rail__desktop-folio, .share-rail__menu-trigger');
      return { headerControls, filledPrimaryInViewport: filled, railControls, folio: folio ? folio.innerText.trim() : null };
    });
    if (route === '/refer') {
      const t0 = Date.now(); await p.click('.share-lang-toggle'); await p.waitForFunction(() => document.documentElement.lang === 'fil');
      out[`${w}/refer`].langSwitchMs = Date.now() - t0;
      out[`${w}/refer`].firstLabel = (await p.locator('label').first().innerText());
      out[`${w}/refer`].lastBeforeSubmit = await p.evaluate(() => { const f = document.querySelector('form'); const inputs = [...f.querySelectorAll('input:not(#refer-website)')]; return inputs[0].id + ' ... ' + inputs[inputs.length - 1].id; });
    }
    await p.close();
  }
}
await b.close();
console.log(JSON.stringify(out, null, 1));
