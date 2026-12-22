// Offline queue E2E: offline submit -> /thank-you queued, IndexedDB record, draft purged.
// Usage: node tests/e2e/offline-queue.e2e.mjs [baseUrl]
import { chromium } from 'playwright-core';
const base = process.argv[2] ?? 'http://localhost:4319';
const exe = process.env.CHROME_PATH ?? process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe';
const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const ctx = await b.newContext(); const p = await ctx.newPage(); const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
const countQ = () => p.evaluate(() => new Promise((r) => { const q = indexedDB.open('share-eye-referral-db'); q.onsuccess = () => { const c = q.result.transaction('pendingReferrals').objectStore('pendingReferrals').count(); c.onsuccess = () => r(c.result); }; }));
await p.goto(base + '/refer'); await p.waitForSelector('form');
const fill = { '#refer-patient-full-name': 'Juan Dela Cruz', '#refer-location': 'SPMC Davao', '#refer-religion': 'Catholic', '#refer-relative-name': 'Maria Santos', '#refer-relation': 'Daughter', '#refer-contact-number': '09496836024', '#refer-email': 'm@example.com' };
for (const [k, v] of Object.entries(fill)) await p.fill(k, v);
await p.check('#refer-family-consent'); await p.check('#refer-privacy-consent');
await ctx.setOffline(true); await p.waitForTimeout(300);
const notice = await p.locator('.share-refer__notice--offline').count();
await p.click('button[type=submit]'); await p.waitForURL('**/thank-you', { timeout: 5000 }).catch(() => {});
const result = { notice, url: new URL(p.url()).pathname, h1: await p.locator('h1').first().innerText(), queued: await countQ(), draftCleared: (await p.evaluate(() => localStorage.getItem('share_eye_draft_v1'))) === null, errs };
console.log(JSON.stringify(result));
await b.close();
const pass = result.notice === 1 && result.url === '/thank-you' && result.queued === 1 && result.draftCleared && errs.length === 0;
console.log(pass ? 'PASS' : 'FAIL'); process.exit(pass ? 0 : 1);
