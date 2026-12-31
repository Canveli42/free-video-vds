// Sayfa çekimi gerçek tarayıcıdan yapılır; çerez parmak izi sorunları devre dışı.
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const script = resolve(here, 'cf-fetch.py');
const timeout = Number(process.env.CF_TIMEOUT) || 90000;

let chain = Promise.resolve();
function serial(fn) {
  const p = chain.then(fn, fn);
  chain = p.then(() => {}, () => {});
  return p;
}

function run(url) {
  return new Promise(ok => {
    let out = '', err = '', done = false;
    const finish = value => { if (!done) { done = true; clearTimeout(timer); ok(value); } };
    const child = spawn('xvfb-run', ['-a', 'python3', script, url], {
      cwd: resolve(here, '..'),
      env: {...process.env, HOME: process.env.HOME || '/var/lib/free-video'},
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const timer = setTimeout(() => { try { child.kill('SIGKILL'); } catch {} finish(null); }, timeout);
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', d => { out += d; });
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', d => { err = (err + d).slice(-3000); });
    child.on('error', () => finish(null));
    child.on('close', () => {
      const line = out.split('\n').filter(l => l.startsWith('RESULT ')).pop();
      if (!line) {
        if (err.trim()) console.warn('[cf]', err.trim().split('\n').pop());
        return finish(null);
      }
      try {
        const data = JSON.parse(line.slice(7));
        if (!data.html) return finish(null);
        return finish({status: data.status || 200, html: data.html});
      } catch { return finish(null); }
    });
  });
}

export function browserFetch(url) {
  if (!url) return Promise.resolve(null);
  return serial(() => run(url));
}

export async function closeBrowser() {}
export async function refreshSession(url) { return browserFetch(url); }
export function readSession() { return null; }
export function sessionHeaders() { return {}; }
