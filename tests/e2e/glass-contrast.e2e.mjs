// T032 glass contrast probe + F1 check. Usage: node tests/e2e/glass-contrast.e2e.mjs <base-url>
// Text colour vs composited backdrop: glass background (alpha) over the colour under the control.
import { chromium } from 'playwright-core';
const BASE = (process.argv[2] ?? 'http://localhost:4330/eye-tracker-').replace(/\/$/, '') + '/';
const exe = process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe';
const browser = await chromium.launch({ executablePath: exe });
const probe = () => {
  const parse = (c) => { const m = c.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 }; };
  const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const backdrop = (el) => {
    let layers = []; let n = el.parentElement;
    while (n) { const c = parse(getComputedStyle(n).backgroundColor); if (c.a > 0) { layers.push(c); if (c.a >= 1) break; } n = n.parentElement; }
    let base = { r: 255, g: 255, b: 255, a: 1 };
    for (const l of layers.reverse()) base = over(l, base);
    return base;
  };
  const sel = '.share-btn, .share-btn-s, .share-chapter, .share-lang-toggle, .share-topbar__hotline, .share-topbar__refer, .share-topbar__menu-trigger, .share-contents__thumb, .share-refer__draft-clear';
  return [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.disabled).map((e) => {
    const s = getComputedStyle(e);
    const bg = over(parse(s.backgroundColor), backdrop(e));
    const fg = parse(s.color);
    return { cls: e.className.split(' ')[0], label: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 24), ratio: Math.round(ratio(over(fg, bg), bg) * 100) / 100 };
  });
};
const out = {};
for (const w of [1440, 390]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w > 1000 ? 900 : 844 } });
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: 'networkidle' });
  const rows = [...await p.evaluate(probe)];
  await p.locator('.share-hardcover').click(); await p.waitForTimeout(1300);
  rows.push(...await p.evaluate(probe));
  await p.getByRole('button', { name: /Contents/ }).click(); await p.waitForTimeout(200);
  rows.push(...await p.evaluate(probe));
  await p.keyboard.press('Escape');
  await p.goto(BASE + 'refer', { waitUntil: 'networkidle' });
  rows.push(...await p.evaluate(probe));
  // F1: press on the right edge of the last spread keeps focus on its heading
  let f1 = null;
  if (w >= 1024) {
    await p.goto(BASE, { waitUntil: 'networkidle' });
    await p.locator('.share-hardcover').click(); await p.waitForTimeout(1300);
    for (let i = 0; i < 5; i++) { await p.getByRole('button', { name: 'Next page' }).click(); await p.waitForTimeout(1000); }
    await p.locator('#spread-06-heading').focus();
    const r = await p.locator('#spread-06 .share-page').boundingBox();
    await p.mouse.move(r.x + r.width - 10, r.y + r.height - 30); await p.mouse.down();
    await p.mouse.move(r.x + r.width - 300, r.y + r.height - 30); await p.mouse.up(); await p.waitForTimeout(400);
    f1 = await p.evaluate(() => document.activeElement?.id);
  }
  const uniq = Object.values(Object.fromEntries(rows.map((r) => [r.cls + r.label, r])));
  out[w] = { min: Math.min(...uniq.map((r) => r.ratio)), count: uniq.length, fail: uniq.filter((r) => r.ratio < 4.5), f1, rows: uniq };
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
process.exit(Object.values(out).some((o) => o.fail.length || (o.f1 !== null && o.f1 !== 'spread-06-heading')) ? 1 : 0);
