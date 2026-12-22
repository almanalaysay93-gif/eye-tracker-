// Local mock of the Apps Script web app. Executes the real apps-script/Code.gs.
// Usage: node scripts/mock-apps-script-server.mjs [port]
// POST /exec   -> 302 to /echo (like script.google.com -> googleusercontent), which returns doPost JSON.
// GET  /state  -> { rows, mails } counts for tests. POST /fail?n=2 -> next n requests answer 503.
import http from 'node:http';
import { createAppsScriptHarness } from './apps-script-harness.mjs';

const port = Number(process.argv[2] ?? process.env.MOCK_PORT ?? 8787);
const harness = createAppsScriptHarness();
const pending = new Map();
let failNext = 0;
let seq = 0;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...cors, ...headers });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://127.0.0.1:${port}`);

  if (req.method === 'OPTIONS') {
    // Real Apps Script drops preflight. A preflight here means the client is wrong.
    send(res, 405, { ok: false, code: 'PREFLIGHT_NOT_SUPPORTED' });
    return;
  }
  if (req.method === 'GET' && url.pathname === '/state') {
    send(res, 200, {
      rows: harness.state.rows.length - (harness.state.rows.length > 0 ? 1 : 0),
      mails: harness.state.mails.length,
    });
    return;
  }
  if (req.method === 'POST' && url.pathname === '/fail') {
    failNext = Number(url.searchParams.get('n') ?? 1);
    send(res, 200, { ok: true });
    return;
  }
  if (req.method === 'GET' && url.pathname === '/echo') {
    const id = url.searchParams.get('id') ?? '';
    const body = pending.get(id);
    pending.delete(id);
    if (body === undefined) {
      send(res, 404, { ok: false, code: 'NOT_FOUND' });
      return;
    }
    send(res, 200, harness.post(body));
    return;
  }
  if (req.method === 'POST' && url.pathname === '/exec') {
    let raw = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      if (failNext > 0) {
        failNext -= 1;
        send(res, 503, { ok: false, code: 'UNAVAILABLE' });
        return;
      }
      const id = String((seq += 1));
      pending.set(id, raw);
      res.writeHead(302, { Location: `/echo?id=${id}`, ...cors });
      res.end();
    });
    return;
  }
  send(res, 404, { ok: false, code: 'NOT_FOUND' });
});

server.listen(port, '127.0.0.1', () => {
  console.log(`mock-apps-script listening on http://127.0.0.1:${port}/exec`);
});
