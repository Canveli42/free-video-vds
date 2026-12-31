// Loaded only in the isolated performance-test child. Keep the real SSO
// client and middleware, but route their requests to a private test server.
import http from 'node:http';
import {once} from 'node:events';
import assert from 'node:assert/strict';

assert.equal(process.env.NODE_ENV, 'test');
assert.equal(process.env.HOST, '127.0.0.1');
assert.match(process.env.DATA_DIR, /[/\\]site-perf-[a-zA-Z0-9]+$/);
assert.match(process.env.TEST_GATE_COOKIE, /^__Host-gate=[a-f0-9-]{36}$/);

// In production the source worker creates its tables before the panel
// reads them. Initialize that schema only, without launching any workers.
await import('../sources/db.mjs');

const gate = http.createServer((req, res) => {
  const h = req.headers;
  if (req.method !== 'GET' || req.url !== '/_check' ||
      h.host !== 'freevideochatlive.com' || !h['x-gate-uri']?.startsWith('/') ||
      !['GET', 'POST'].includes(h['x-gate-method'])) {
    return res.writeHead(403).end();
  }
  if (h.cookie === '__Host-gate=unavailable') return res.writeHead(503).end();
  res.writeHead(h.cookie === process.env.TEST_GATE_COOKIE ? 204 : 401).end();
});
gate.listen(0, '127.0.0.1');
await once(gate, 'listening');
gate.unref();
const request = http.request;
http.request = (options, callback) => {
  assert.equal(options.hostname, '127.0.0.1');
  assert.equal(options.port, 39110);
  return request({...options, port: gate.address().port}, callback);
};
