// Magazine motion E2E: WebGL canvas on /, three absent on /refer, wheel->horizontal,
// 0deg tilt at rest, reduced motion => static backdrop and no three request.
import { chromium } from 'playwright-core';
const base = process.argv[2] ?? 'http://localhost:4319';
const exe = process.env.CHROME_PATH ?? process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe';
const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const out = {};
const errs = [];
{
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.on('pageerror', (e) => errs.push(e.message));
  const threeReq = []; p.on('request', (r) => /three-/.test(r.url()) && threeReq.push(r.url()));
  await p.goto(base + '/'); await p.waitForTimeout(2500);
  out.canvas = await p.locator('canvas.share-luminous-canvas').count();
  out.threeOnHome = threeReq.length > 0;
  const before = await p.$eval('.share-magazine-track', (t) => t.scrollLeft);
  await p.mouse.move(720, 450); await p.mouse.wheel(0, 900); await p.waitForTimeout(900);
  out.wheelMovedX = (await p.$eval('.share-magazine-track', (t) => t.scrollLeft)) > before;
  await p.waitForTimeout(700);
  out.restTransforms = await p.$$eval('.share-spread', (s) => s.map((e) => e.style.transform).filter((t) => t.includes('rotate')).length);
  await p.screenshot({ path: process.env.TEMP + '/home-1440.png' });
  await p.close();
}
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const threeReq = []; p.on('request', (r) => /three-/.test(r.url()) && threeReq.push(r.url()));
  await p.goto(base + '/refer'); await p.waitForTimeout(1500);
  out.threeOnRefer = threeReq.length > 0;
  await p.close();
}
{
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const threeReq = []; p.on('request', (r) => /three-/.test(r.url()) && threeReq.push(r.url()));
  await p.goto(base + '/'); await p.waitForTimeout(1500);
  out.reducedCanvas = await p.locator('canvas.share-luminous-canvas').count();
  out.reducedStatic = await p.locator('.share-static-backdrop').count();
  out.threeReduced = threeReq.length > 0;
  out.glimmerAnim = await p.$$eval('.share-glimmer-btn[data-glimmer="true"]', (e) => e.map((x) => getComputedStyle(x, '::after').animationName));
  await p.close();
}
out.errs = errs;
await b.close();
console.log(JSON.stringify(out));
const pass = out.canvas === 1 && out.threeOnHome && out.wheelMovedX && out.restTransforms === 0 && !out.threeOnRefer && out.reducedCanvas === 0 && out.reducedStatic === 1 && !out.threeReduced && errs.length === 0;
console.log(pass ? 'PASS' : 'FAIL'); process.exit(pass ? 0 : 1);
