import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {dataDir} from '../storage.mjs';

const SESSION_FILE = resolve(dataDir, 'escortnews-session.json');

export function readSession() {
  try {
    const data = JSON.parse(readFileSync(SESSION_FILE, 'utf8'));
    if (!data?.cookies?.length || !data?.ua) return null;
    return data;
  } catch { return null; }
}

export function sessionHeaders(session = readSession()) {
  if (!session) return {};
  return {
    'User-Agent': session.ua,
    'Cookie': session.cookies.map(c => `${c.name}=${c.value}`).join('; '),
  };
}

export async function refreshSession(url = 'https://escortnews.eu/') {
  let chromium;
  try { ({chromium} = await import('playwright')); }
  catch { console.warn('playwright yüklü değil; oturum yenilenemedi'); return null; }
  const browser = await chromium.launch({headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage']});
  try {
    const context = await browser.newContext({
      locale: 'tr-TR',
      timezoneId: 'Europe/Istanbul',
      viewport: {width: 1366, height: 768},
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    });
    const page = await context.newPage();
    await page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000});
    const deadline = Date.now() + 45000;
    let title = '';
    while (Date.now() < deadline) {
      title = await page.title().catch(() => '');
      if (!/just a moment|attention required|bir dakika|access denied/i.test(title)) break;
      await page.waitForTimeout(1500);
    }
    if (/just a moment|attention required|bir dakika/i.test(title)) {
      console.warn('Cloudflare challenge çözülemedi:', title);
      return null;
    }
    const cookies = await context.cookies();
    const ua = await page.evaluate(() => navigator.userAgent);
    const session = {ua, cookies, savedAt: Date.now()};
    writeFileSync(SESSION_FILE, JSON.stringify(session), {mode: 0o600});
    console.log('Cloudflare oturumu kaydedildi:', cookies.length, 'çerez');
    return session;
  } finally {
    await browser.close();
  }
}
