// Full-stack browser QA against the mock Apps Script server (real Code.gs).
// Prereq: node scripts/mock-apps-script-server.mjs 8787
//         VITE_APPS_SCRIPT_URL=http://127.0.0.1:8787/exec npx vite build --outDir dist-qa
//         npx vite preview --outDir dist-qa --port 4320
// Usage: node tests/e2e/browser-qa.mjs [siteUrl] [mockUrl]
import { chromium } from 'playwright-core';
const site = process.argv[2] ?? 'http://localhost:4320';
const mock = process.argv[3] ?? 'http://127.0.0.1:8787';
const exe = process.env.CHROME_PATH ?? process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe';
const state = async () => (await fetch(mock + '/state')).json();
const results = [];
const check = (id, name, pass, detail) => results.push({ id, name, pass: Boolean(pass), detail });

const b = await chromium.launch({ executablePath: exe });
const fill = async (p, overrides = {}) => {
  const v = { '#refer-patient-full-name': 'Juan Dela Cruz', '#refer-location': 'SPMC, Davao City', '#refer-religion': 'Roman Catholic', '#refer-relative-name': 'Maria Santos', '#refer-relation': 'Daughter', '#refer-contact-number': '+63 949 683 6024', '#refer-email': 'maria@example.com', ...overrides };
  for (const [k, val] of Object.entries(v)) await p.fill(k, val);
  await p.check('#refer-family-consent'); await p.check('#refer-privacy-consent');
};

for (const w of [1440, 390]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
  const p = await ctx.newPage(); const errs = []; const csp = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && /Content Security Policy/i.test(m.text()) && csp.push(m.text()));
  const preflights = []; p.on('request', (r) => r.method() === 'OPTIONS' && preflights.push(r.url()));

  // B1: mid-entry EN -> FIL switch keeps values.
  await p.goto(site + '/refer'); await p.waitForSelector('form');
  await p.fill('#refer-patient-full-name', 'Juan Dela Cruz'); await p.fill('#refer-email', 'maria@');
  await p.locator('#refer-email').blur();
  await p.click('.share-lang-toggle'); await p.waitForFunction(() => document.documentElement.lang === 'fil');
  const kept = await p.inputValue('#refer-patient-full-name');
  const filError = await p.locator('#refer-email-error').innerText().catch(() => '');
  check('B1', `${w} FIL switch keeps entered values and translates errors`, kept === 'Juan Dela Cruz' && filError && !/valid email/i.test(filError), { kept, filError });
  await p.click('.share-lang-toggle');

  // B2: happy path with double click, real Code.gs behind a 302.
  const before = await state();
  await fill(p);
  await p.locator('button[type=submit]').dblclick();
  await p.waitForURL('**/thank-you', { timeout: 15000 });
  await p.waitForSelector('.share-confirm__ref-code');
  const ref = await p.locator('.share-confirm__ref-code').innerText();
  const after = await state();
  check('B2', `${w} submit reaches Sheet once and mails once`, after.rows - before.rows === 1 && after.mails - before.mails === 1 && /^SHARE-[0-9A-F]{8}$/.test(ref), { ref, rows: after.rows - before.rows, mails: after.mails - before.mails });
  check('B3', `${w} no CORS preflight and no CSP violation`, preflights.length === 0 && csp.length === 0, { preflights, csp });
  check('B4', `${w} draft purged after send`, (await p.evaluate(() => localStorage.getItem('share_eye_draft_v1'))) === null);
  check('B5', `${w} reference code has no PII and URL has no query`, !ref.includes('Juan') && !p.url().includes('?'), { url: p.url() });
  await p.reload(); await p.waitForSelector('h1'); await p.waitForTimeout(800);
  check('B6', `${w} direct reload of /thank-you shows neutral state`, (await p.locator('.share-confirm__ref-code').count()) === 0);

  // B7: server outage -> error state -> retry reuses requestId (no duplicate row).
  await fetch(mock + '/fail?n=3', { method: 'POST' });
  await p.goto(site + '/refer'); await p.waitForSelector('form');
  await fill(p, { '#refer-patient-full-name': 'Retry Case' });
  const s0 = await state();
  await p.click('button[type=submit]');
  await p.waitForSelector('.share-refer__network-error', { timeout: 20000 });
  const keptAfterError = await p.inputValue('#refer-patient-full-name');
  await p.click('button[type=submit]');
  await p.waitForURL('**/thank-you', { timeout: 15000 });
  const s1 = await state();
  check('B7', `${w} outage shows retry, keeps data, retry sends once`, keptAfterError === 'Retry Case' && s1.rows - s0.rows === 1, { rows: s1.rows - s0.rows });

  // B8: offline submit queues, reconnect replays to the server exactly once.
  await p.goto(site + '/refer'); await p.waitForSelector('form');
  await fill(p, { '#refer-patient-full-name': 'Offline Case' });
  const s2 = await state();
  await ctx.setOffline(true);
  await p.click('button[type=submit]');
  await p.waitForURL('**/thank-you', { timeout: 10000 });
  await p.waitForSelector('.share-confirm-sheet h1, .share-confirm__header h1', { timeout: 10000 }).catch(() => {});
  const queuedTitle = await p.locator('h1').innerText();
  await ctx.setOffline(false);
  await p.waitForTimeout(3000);
  const s3 = await state();
  check('B8', `${w} offline queue replays once on reconnect`, s3.rows - s2.rows === 1 && /Saved|Device|Naka-save|device/i.test(queuedTitle), { queuedTitle, rows: s3.rows - s2.rows });

  // B9: XSS payload is rendered as text.
  await p.goto(site + '/refer'); await p.waitForSelector('form');
  await p.fill('#refer-patient-full-name', '<img src=x onerror=window.__xss=1>');
  await p.locator('#refer-patient-full-name').blur();
  check('B9', `${w} XSS payload not executed`, !(await p.evaluate(() => window.__xss)));

  check('B10', `${w} no page errors`, errs.length === 0, errs);
  await ctx.close();
}

// B11: reduced motion on /.
{
  const p = await b.newPage({ reducedMotion: 'reduce' }); const three = [];
  p.on('request', (r) => /three-/.test(r.url()) && three.push(r.url()));
  await p.goto(site + '/'); await p.waitForTimeout(1500);
  check('B11', 'reduced motion: static backdrop, no three', three.length === 0 && (await p.locator('.share-static-backdrop').count()) === 1);
}
await b.close();
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.id} ${r.name}${r.pass ? '' : ' ' + JSON.stringify(r.detail)}`);
const failed = results.filter((r) => !r.pass).length;
console.log(`${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
