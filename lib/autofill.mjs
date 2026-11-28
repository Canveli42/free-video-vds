import { cities } from './regions.mjs';
import { bioTemplates } from './bio-templates.mjs';

const TR = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', Ç: 'c', Ğ: 'g', İ: 'i', Ö: 'o', Ş: 's', Ü: 'u' };

function seedOf(id) {
  let h = 7;
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 99991;
  return h;
}

export function slugify(title, id) {
  const base = String(title || 'profil')
    .replace(/[çğıöşüÇĞİÖŞÜ]/g, c => TR[c])
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'profil';
  return base + '-' + String(id).replace(/-/g, '').slice(0, 5);
}

// İsimsiz slug: panelde yazılan isim URL'de görünmez.
export function anonSlug(id) {
  const a = seedOf(String(id) + 'a').toString(36).padStart(4, '0');
  const b = (seedOf(String(id) + 'b') % 1296).toString(36).padStart(2, '0');
  return 'm' + a + b;
}

export const labelFor = id => 'Model ' + (seedOf(String(id) + 'n') % 9000 + 1000);

const TAG_POOL = ['gunduz', 'gece', 'sabah', 'aksam', 'otel', 'eve-gelen', 'kamera', 'sesli', 'sabirli', 'guler-yuz', 'ingilizce', 'urduca', 'bengalce', 'yeni', 'deneyimli', 'sohbet', 'sakin', 'enerjik', 'zarif', 'samimi', 'kisa-gorusme', 'uzun-gorusme', 'hafta-sonu', 'sehir-merkezi'];

export function tagsFor(id, count = 3) {
  const s = seedOf(id), out = [];
  for (let i = 0; i < count; i++) out.push(TAG_POOL[(s + i * 11) % TAG_POOL.length]);
  return [...new Set(out)];
}

const SLOTS = [
  { from: '10:00', to: '16:00' }, { from: '12:00', to: '18:00' },
  { from: '14:00', to: '20:00' }, { from: '16:00', to: '22:00' },
  { from: '18:00', to: '00:00' }, { from: '19:00', to: '02:00' },
  { from: '20:00', to: '01:00' }, { from: '11:00', to: '15:00' }
];

export const availabilityFor = id => SLOTS[seedOf(id) % SLOTS.length];

export function pickRegion(profiles) {
  const used = new Map(cities.map(c => [c.slug, 0]));
  for (const p of profiles) if (p.region && used.has(p.region)) used.set(p.region, used.get(p.region) + 1);
  let best = null, low = Infinity;
  for (const c of cities) {
    const n = used.get(c.slug);
    if (n < low) { low = n; best = c.slug; }
  }
  return best;
}

const pick = (list, n) => list[n % list.length];

export function bioFor(lang, p) {
  const set = bioTemplates[lang] || bioTemplates.en;
  const s = seedOf(p._id || p.slug || '');
  const from = p.available?.from || p.from || '11:00';
  const to = p.available?.to || p.to || '19:00';
  const fill = tpl => tpl
    .replace('{city}', p.cityName || '')
    .replace('{from}', from)
    .replace('{to}', to);
  return [
    `${pick(set.open, s)} ${p.label || p.title || 'Model'}, ${fill(pick(set.where, s >> 2))}.`,
    fill(pick(set.when, s >> 5)),
    pick(set.extra, s >> 8),
    pick(set.close, s >> 11)
  ].join(' ');
}
