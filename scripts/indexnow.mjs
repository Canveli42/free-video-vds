#!/usr/bin/env node
/**
 * IndexNow toplu bildirim betiği.
 *
 * Sitemap'i okur, içindeki tüm URL'leri IndexNow'a bildirir.
 *
 * Kullanım (sunucuda, /opt/free-video içinde):
 *   PUBLIC_ORIGIN=https://freevideochatlive.com node scripts/indexnow.mjs
 *
 * Test (hiçbir şey göndermeden listeyi gör):
 *   PUBLIC_ORIGIN=https://freevideochatlive.com DRY_RUN=1 node scripts/indexnow.mjs
 */

const ORIGIN = (process.env.PUBLIC_ORIGIN || 'https://freevideochatlive.com').replace(/\/+$/, '');
const KEY = process.env.INDEXNOW_KEY || 'f7c1a9e4b2d6538a0c5f4e7b9d1a3c60';
const KEY_LOCATION = `${ORIGIN}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH_SIZE = 10000;
const DRY_RUN = process.env.DRY_RUN === '1';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function loadUrls() {
  const url = `${ORIGIN}/sitemap.xml`;
  const res = await fetch(url, { headers: { 'User-Agent': 'indexnow-script/1.0' } });
  if (!res.ok) throw new Error(`Sitemap alınamadı: ${url} -> HTTP ${res.status}`);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1].trim())
    .filter((u) => u.startsWith(ORIGIN));
  if (!urls.length) throw new Error('Sitemap içinde URL bulunamadı.');
  return [...new Set(urls)];
}

async function pingBatch(batch, index, total) {
  const payload = {
    host: new URL(ORIGIN).host,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: batch
  };

  if (DRY_RUN) {
    console.log(`[dry-run] ${batch.length} URL gönderilecekti:`, batch.slice(0, 3), '...');
    return 200;
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload)
  });

  console.log(`Batch ${index}/${total} -> HTTP ${res.status} (${batch.length} URL)`);
  return res.status;
}

async function main() {
  console.log(`Origin: ${ORIGIN}`);
  console.log(`Key location: ${KEY_LOCATION}`);
  if (DRY_RUN) console.log('DRY_RUN modu: istek gönderilmeyecek.');

  const urls = await loadUrls();
  console.log(`Toplam ${urls.length} URL bulundu.`);

  const batches = [];
  for (let i = 0; i < urls.length; i += BATCH_SIZE) {
    batches.push(urls.slice(i, i + BATCH_SIZE));
  }

  let failed = 0;
  for (let i = 0; i < batches.length; i += 1) {
    const status = await pingBatch(batches[i], i + 1, batches.length);
    if (status >= 300) failed += 1;
    if (i < batches.length - 1) await sleep(1500);
  }

  console.log(failed ? `Bitti, ${failed} batch hata verdi.` : 'Bitti, hepsi kabul edildi.');
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error('Hata:', err.message);
  process.exit(1);
});
