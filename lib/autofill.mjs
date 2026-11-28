import { cities } from './regions.mjs';
import { names, ages, descTemplates } from './bio-templates.mjs';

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

export function anonSlug(id) {
  const a = seedOf(String(id) + 'a').toString(36).padStart(4, '0');
  const b = (seedOf(String(id) + 'b') % 1296).toString(36).padStart(2, '0');
  return 'm' + a + b;
}

export const nameFor = id => names[seedOf(String(id) + 'nm') % names.length];
export const ageFor = id => ages[seedOf(String(id) + 'ag') % ages.length];
export const labelFor = id => 'Model ' + (seedOf(String(id) + 'n') % 9000 + 1000);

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
  const set = descTemplates[lang] || descTemplates.en;
  const s = seedOf(p._id || p.slug || '');
  const fill = t => t.replace('{city}', p.cityName || '').replace('{name}', p.name || '');
  return [fill(pick(set.intro, s)), fill(pick(set.more, s >> 4))].join(' ');
}
