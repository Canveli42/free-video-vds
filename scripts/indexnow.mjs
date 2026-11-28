// Sitemap'teki URL'leri IndexNow'a (Bing, Yandex, Seznam) bildirir.
// Kullanım: PUBLIC_ORIGIN=https://freevideochatlive.com node scripts/indexnow.mjs
const origin = process.env.PUBLIC_ORIGIN || 'https://freevideochatlive.com';
const key = 'f7c1a9e4b2d6538a0c5f4e7b9d1a3c60';

const res = await fetch(origin + '/sitemap.xml');
if (!res.ok) throw new Error('Sitemap alınamadı: ' + res.status);
const xml = await res.text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(/&amp;/g, '&'));
if (!urls.length) throw new Error('Sitemap boş.');
console.log(urls.length + ' URL gönderiliyor…');

const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(origin).host, key, keyLocation: origin + '/' + key + '.txt', urlList: urls })
});
console.log('IndexNow yanıtı:', r.status, r.statusText);
