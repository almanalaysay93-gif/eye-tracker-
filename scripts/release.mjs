/**
 * Builds a release for GitHub Pages into dist/.
 *   npm run release          build, prerender, verify
 *   npm run release:deploy   the same, then push dist/ to gh-pages
 *
 * The referral form cannot send without VITE_APPS_SCRIPT_URL. The address is kept out of the repo on
 * purpose. This script takes it from .env.local or the environment, else from the live site
 * (origin/gh-pages), and stops if it finds none.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const BASE = '/eye-tracker-/';
const ORIGIN = 'https://almanalaysay93-gif.github.io';
const ENDPOINT = /https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/;
const DEPLOY = process.argv.includes('--deploy');

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).trim();

function readEnv(file) {
  const abs = path.join(ROOT, file);
  if (!fs.existsSync(abs)) return {};
  return Object.fromEntries(
    fs.readFileSync(abs, 'utf8').split(/\r?\n/).filter((l) => /^\w+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]),
  );
}

function liveEndpoint() {
  git('fetch', '--quiet', 'origin', '+refs/heads/gh-pages:refs/remotes/origin/gh-pages');
  const files = git('ls-tree', '-r', '--name-only', 'origin/gh-pages', 'assets/').split('\n').filter((f) => f.endsWith('.js'));
  for (const file of files) {
    const hit = git('show', `origin/gh-pages:${file}`).match(ENDPOINT);
    if (hit) return hit[0];
  }
  return '';
}

if (DEPLOY && git('status', '--porcelain')) throw new Error('Commit your changes before deploying.');

const env = { ...readEnv('.env.example'), ...readEnv('.env.local') };
for (const key of Object.keys(env)) if (process.env[key]) env[key] = process.env[key];
env.VITE_APPS_SCRIPT_URL ||= liveEndpoint();
if (!ENDPOINT.test(env.VITE_APPS_SCRIPT_URL ?? '')) throw new Error('VITE_APPS_SCRIPT_URL is missing. Referrals could not be sent.');

execFileSync(process.execPath, [path.join(ROOT, 'node_modules/vite/bin/vite.js'), 'build'], {
  cwd: ROOT,
  stdio: 'inherit',
  env: { ...process.env, ...env, BASE_PATH: BASE },
});
for (const file of fs.readdirSync(path.join(DIST, 'assets'))) if (file.endsWith('.map')) fs.rmSync(path.join(DIST, 'assets', file));

// ---- Prerender ----
const PUBLISHER = {
  '@type': 'MedicalOrganization',
  name: 'SHARE',
  alternateName: 'Southern Philippines Medical Center SHARE',
  address: { '@type': 'PostalAddress', addressLocality: 'Davao City', addressCountry: 'PH' },
  telephone: '09496836024',
};
const page = (name, extra = {}) => ({ '@context': 'https://schema.org', '@type': 'MedicalWebPage', name, inLanguage: ['en', 'fil'], ...extra, publisher: PUBLISHER });
const ROUTES = [
  { path: '', files: ['index.html'], title: 'SHARE Eye Donation | Compassionate Corneal Donation Guide', index: true, ld: page('SHARE Eye Donation', { about: { '@type': 'MedicalProcedure', name: 'Corneal donation' } }) },
  { path: 'refer', files: ['refer.html', 'refer/index.html'], title: 'Submit Eye Donation Referral | SHARE Eye Donation', index: true, ld: page('Submit an Eye Donation Referral') },
  { path: 'privacy', files: ['privacy.html', 'privacy/index.html'], title: 'Privacy Notice | SHARE Eye Donation', index: true },
  { path: 'thank-you', files: ['thank-you.html', 'thank-you/index.html'], title: 'Referral Confirmation | SHARE Eye Donation', index: false },
  { path: 'not-found', files: ['404.html'], title: 'SHARE Eye Donation', index: false },
];
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://script.google.com https://script.googleusercontent.com; object-src 'none'; base-uri 'self'; form-action 'self'";
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

const shell = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const description = shell.match(/name="description"\s+content="([^"]+)"/)[1];

function headFor(route) {
  const lines = [
    `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
    '<meta name="referrer" content="no-referrer" />',
    `<meta name="robots" content="${route.index ? 'index, follow' : 'noindex, nofollow'}" />`,
    route.index && `<link rel="canonical" href="${ORIGIN}${BASE}${route.path}" />`,
    `<meta property="og:title" content="${route.title}" />`,
    `<meta property="og:description" content="${description}" />`,
    '<meta property="og:type" content="website" />',
    route.ld && `<script type="application/ld+json">${JSON.stringify(route.ld)}</script>`,
  ];
  return lines.filter(Boolean).map((l) => `    ${l}\n`).join('');
}

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(BASE.length);
  const file = path.join(DIST, rel);
  const ext = path.extname(file);
  if (ext && file.startsWith(DIST + path.sep) && fs.existsSync(file)) {
    res.writeHead(200, { 'content-type': TYPES[ext] ?? 'application/octet-stream' });
    res.end(fs.readFileSync(file));
  } else if (ext) {
    res.writeHead(404).end();
  } else {
    res.writeHead(200, { 'content-type': 'text/html' }).end(shell);
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));

async function launch() {
  const { chromium } = await import('playwright-core');
  const tries = [{ executablePath: process.env.CHROMIUM_PATH }, { channel: 'chrome' }, { channel: 'msedge' }, {}];
  for (const options of tries) {
    if ('executablePath' in options && !options.executablePath) continue;
    try {
      return await chromium.launch(options);
    } catch {
      // Try the next installed browser.
    }
  }
  throw new Error('No browser for prerendering. Install Chrome, or set CHROMIUM_PATH.');
}

const browser = await launch();
try {
  for (const route of ROUTES) {
    const context = await browser.newContext({ locale: 'en-US', serviceWorkers: 'block', viewport: { width: 1280, height: 800 } });
    // Only our own files load: no fonts, and never a request to the live referral backend.
    await context.route((url) => url.hostname !== '127.0.0.1', (r) => r.abort());
    const tab = await context.newPage();
    await tab.addInitScript(() => {
      // Without observers or animation frames the scroll system leaves the static markup untouched.
      window.requestAnimationFrame = () => 0;
    });
    await tab.goto(`http://127.0.0.1:${server.address().port}${BASE}${route.path}`);
    await tab.waitForSelector('#root main h1');
    const body = await tab.evaluate(() => {
      const root = document.getElementById('root').cloneNode(true);
      root.querySelectorAll('[style]').forEach((el) => el.removeAttribute('style'));
      return root.innerHTML;
    });
    await context.close();
    const html = shell
      .replace(/<title>[^<]*<\/title>/, `<title>${route.title}</title>`)
      .replace(/ *<\/head>/, () => `${headFor(route)}  </head>`)
      .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
    for (const file of route.files) {
      fs.mkdirSync(path.dirname(path.join(DIST, file)), { recursive: true });
      fs.writeFileSync(path.join(DIST, file), html);
    }
  }
} finally {
  await browser.close();
  server.close();
}

// ---- Verify ----
const bundles = fs.readdirSync(path.join(DIST, 'assets')).filter((f) => f.endsWith('.js'));
if (!bundles.some((f) => fs.readFileSync(path.join(DIST, 'assets', f), 'utf8').includes(env.VITE_APPS_SCRIPT_URL))) {
  throw new Error('The referral URL is not in the build.');
}
for (const file of ROUTES.flatMap((r) => r.files)) {
  const html = fs.readFileSync(path.join(DIST, file), 'utf8');
  for (const [, asset] of html.matchAll(/\/eye-tracker-\/(assets\/[^"]+)/g)) {
    if (!fs.existsSync(path.join(DIST, asset))) throw new Error(`${file} needs missing ${asset}`);
  }
}
for (const lint of ['lint-architecture.mjs', 'lint-tokens.mjs']) execFileSync(process.execPath, [path.join(ROOT, 'scripts', lint)], { cwd: ROOT, stdio: 'inherit' });
console.log('Release ready in dist/. Referral URL present.');

// ---- Deploy ----
if (DEPLOY) {
  const tree = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pages-')), 'site');
  git('fetch', '--quiet', 'origin', '+refs/heads/gh-pages:refs/remotes/origin/gh-pages');
  git('worktree', 'add', '--quiet', '--detach', tree, 'origin/gh-pages');
  try {
    for (const entry of fs.readdirSync(tree)) if (entry !== '.git') fs.rmSync(path.join(tree, entry), { recursive: true });
    fs.cpSync(DIST, tree, { recursive: true });
    git('-C', tree, 'add', '-A');
    git('-C', tree, 'commit', '--quiet', '-m', `Deploy ${git('log', '-1', '--format=%s')} (${git('rev-parse', '--short', 'HEAD')})`);
    git('-C', tree, 'push', 'origin', 'HEAD:gh-pages');
    console.log('Pushed to gh-pages. GitHub publishes it in about a minute.');
  } finally {
    git('worktree', 'remove', '--force', tree);
  }
}
