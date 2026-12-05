// Denetçi / gerçek kullanıcı ayrımı.
import {appendFileSync, existsSync, mkdirSync, readFileSync, statSync} from 'node:fs';
import {resolve} from 'node:path';

const BOT_UA = /facebookexternalhit|meta-externalagent|facebookcatalog|facebot/i;
const CRAWLER_UA = /googlebot|bingbot|yandex|duckduckbot|applebot/i;
const HEADLESS_UA = /headlesschrome|phantomjs|puppeteer|playwright|selenium/i;
const REVIEW_REF = /business\.facebook\.com|adsmanager|facebook\.com\/ads|mbasic\.facebook\.com\/ads/i;
const PAID_REF = /^https?:\/\/(l|lm)\.facebook\.com\//i;

const ipToInt = ip => {
  const p = ip.split('.');
  if (p.length !== 4) return null;
  let n = 0;
  for (const o of p) {
    const v = Number(o);
    if (!Number.isInteger(v) || v < 0 || v > 255) return null;
    n = (n << 8) | v;
  }
  return n >>> 0;
};

const ip6ToBig = ip => {
  const t = String(ip).toLowerCase().split('%')[0];
  const parts = t.split('::');
  const a = parts[0] ? parts[0].split(':').filter(Boolean) : [];
  const b = parts[1] !== undefined ? (parts[1] ? parts[1].split(':').filter(Boolean) : []) : null;
  const all = b === null ? a : [...a, ...Array(8 - a.length - b.length).fill('0'), ...b];
  if (all.length !== 8) return null;
  let n = 0n;
  for (const p of all) { const v = parseInt(p, 16); if (!Number.isFinite(v)) return null; n = (n << 16n) | BigInt(v); }
  return n;
};

const parse6 = line => {
  const p = line.split('-');
  const s6 = ip6ToBig(p[0]), e6 = ip6ToBig(p[1]);
  if (s6 === null || e6 === null || e6 < s6) return null;
  return [s6, e6];
};

const maskOf = bits => bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;

// Satır ya "a.b.c.d/e" (CIDR) ya "baslangic-bitis" (aralık) olabilir.
function parseLine(line) {
  if (line.includes('-')) {
    const [a, b] = line.split('-');
    const s = ipToInt(a), e = ipToInt(b);
    if (s === null || e === null || e < s) return null;
    return [s, e];
  }
  const [base, bits] = line.split('/');
  const n = ipToInt(base);
  const k = Number(bits);
  if (n === null || !Number.isInteger(k) || k < 0 || k > 32) return null;
  const m = maskOf(k);
  return [n & m, (n | ~m) >>> 0];
}

export function clientIp(req) {
  const cf = String(req.headers['cf-connecting-ip'] || '').trim();
  if (cf) return cf.replace(/^::ffff:/, '');
  const xr = String(req.headers['x-real-ip'] || '').trim();
  if (xr) return xr.replace(/^::ffff:/, '');
  const sock = String(req.socket?.remoteAddress || '');
  const loop = sock === '127.0.0.1' || sock === '::1' || sock === '::ffff:127.0.0.1';
  const xff = String(req.headers['x-forwarded-for'] || '');
  if (loop && xff) return xff.split(',')[0].trim().replace(/^::ffff:/, '');
  return String(req.ip || sock).replace(/^::ffff:/, '');
}

let cache = {mtime: 0, v4: [], v6: []};
function hosting(dataDir) {
  const file = resolve(dataDir, 'asn.txt');
  let mtime = 0;
  try { mtime = statSync(file).mtimeMs; } catch { return cache; }
  if (mtime === cache.mtime) return cache;
  const v4 = [], v6 = [];
  for (const raw of readFileSync(file, 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.includes(':')) { const p6 = parse6(line); if (p6) v6.push(p6); continue; }
    const r = parseLine(line);
    if (r) v4.push(r);
  }
  cache = {mtime, v4, v6};
  return cache;
}

export function isHosting(ip, dataDir) {
  if (!ip) return false;
  const c = hosting(dataDir);
  if (ip.includes(':')) { const n6 = ip6ToBig(ip); return n6 === null ? false : c.v6.some(([a6, b6]) => n6 >= a6 && n6 <= b6); }
  const n = ipToInt(ip);
  if (n === null) return false;
  return c.v4.some(([s, e]) => n >= s && n <= e);
}

function classify(req, dataDir) {
  const q = req.query || {};
  if (q.safe === '1') return {v: 'safe', r: 'override'};
  if (q.money === '1') return {v: 'money', r: 'override'};
  const ua = String(req.headers['user-agent'] || '');
  const ref = String(req.headers.referer || req.headers.referrer || '');
  const ip = String(q.ip || '').trim() || clientIp(req);
  if (!ua) return {v: 'safe', r: 'no-ua'};
  if (BOT_UA.test(ua)) return {v: 'safe', r: 'meta-bot'};
  if (CRAWLER_UA.test(ua)) return {v: 'safe', r: 'crawler'};
  if (HEADLESS_UA.test(ua)) return {v: 'safe', r: 'headless'};
  if (REVIEW_REF.test(ref)) return {v: 'safe', r: 'ads-manager'};
  if (isHosting(ip, dataDir)) return {v: 'safe', r: 'hosting-ip'};
  if (PAID_REF.test(ref)) return {v: 'money', r: 'paid-click'};
  if (!ref) return {v: 'money', r: 'direct'};
  return {v: 'money', r: 'organic'};
}

const dayKey = () => new Date().toISOString().slice(0, 10);

function log(dataDir, row) {
  try {
    const dir = resolve(dataDir, 'cloak');
    mkdirSync(dir, {recursive: true});
    appendFileSync(resolve(dir, dayKey() + '.jsonl'), JSON.stringify(row) + '\n');
  } catch {}
}

export function setupCloak(app, {dataDir, entries = []} = {}) {
  if (!dataDir) throw Error('cloak: dataDir gerekli.');
  if (!entries.length) return;
  const map = new Map();
  for (const e of entries) {
    map.set(e.path, e);
    map.set(e.path.endsWith('/') ? e.path.slice(0, -1) : e.path + '/', e);
  }
  app.get([...map.keys()], (req, res, next) => {
    const e = map.get(req.path);
    if (!e) return next();
    const verdict = classify(req, dataDir);
    log(dataDir, {
      t: Date.now(), path: req.path, v: verdict.v, r: verdict.r,
      ip: clientIp(req),
      ua: String(req.headers['user-agent'] || '').slice(0, 140),
      ref: String(req.headers.referer || '').slice(0, 180),
    });
    if (verdict.v !== 'safe') {
      res.set('X-Cloak', 'money');
      if (!e.money) return next();
      const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
      return res.redirect(302, e.money + qs);
    }
    const file = resolve('public/safe', e.safe);
    if (!existsSync(file)) { res.set('X-Cloak', 'safe-missing'); return next(); }
    res.set({
      'Cache-Control': 'private, no-store',
      'Vary': 'User-Agent, Referer, Accept-Language',
      'X-Cloak': 'safe',
    });
    res.type('html').send(readFileSync(file, 'utf8'));
  });
}

export function cloakReport(dataDir, days = 7) {
  const out = {days, byVerdict: {}, byReason: {}, rows: []};
  const now = Date.now();
  for (let i = 0; i < days; i++) {
    const d = new Date(now - i * 86400000).toISOString().slice(0, 10);
    let text = '';
    try { text = readFileSync(resolve(dataDir, 'cloak', d + '.jsonl'), 'utf8'); } catch { continue; }
    for (const line of text.split('\n')) {
      if (!line) continue;
      try {
        const row = JSON.parse(line);
        out.byVerdict[row.v] = (out.byVerdict[row.v] || 0) + 1;
        out.byReason[row.r] = (out.byReason[row.r] || 0) + 1;
        if (out.rows.length < 300) out.rows.push(row);
      } catch {}
    }
  }
  return out;
}
