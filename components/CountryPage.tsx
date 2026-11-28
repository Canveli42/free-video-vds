import { useEffect, useState } from 'react';
import { languages, type LanguageId } from '../lib/translations';

type Card = { _id: string; slug: string; title: string; photo: string };
type Copy = { h1: string; intro: string; faqTitle: string; faq: string[][]; ui: Record<string, string> };

export default function CountryPage({ copy, country, cities, profiles, lang }: {
  copy: Copy; country: { code: string; name: string };
  cities: { slug: string; name: string; count: number }[]; profiles: Card[]; lang: LanguageId;
}) {
  const [language, setLanguage] = useState<LanguageId>(lang);
  const dir = languages.find(l => l.id === language)?.dir ?? 'ltr';
  useEffect(() => {
    try { const s = localStorage.getItem('cas_site_language') as LanguageId | null; if (s && languages.some(l => l.id === s)) setLanguage(s); } catch { /* varsayılan */ }
  }, []);
  useEffect(() => { document.documentElement.lang = language; document.documentElement.dir = dir; }, [language, dir]);

  const online = profiles.filter(p => p.photo);
  const offline = profiles.filter(p => !p.photo);
  const ordered = [...online, ...offline];

  return (
    <div className="site-page region-page" lang={language} dir={dir}>
      <header className="site-header">
        <div className="site-toolbar">
          <a className="site-brand" href="/" aria-label="Free Video Chat Live — Home" dir="ltr">
            <img src="/favicon.svg?v=1" width="36" height="36" alt="" />
            <span className="site-brand-wordmark"><span>FREE VIDEO</span><span className="site-brand-tagline">CHAT <span className="site-brand-live">LIVE</span></span></span>
          </a>
          <label className="language-picker">
            <select aria-label="Dil" value={language} onChange={e => { const n = e.target.value as LanguageId; setLanguage(n); try { localStorage.setItem('cas_site_language', n); } catch { /* yedek */ } }}>
              {languages.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
            </select>
          </label>
        </div>
      </header>

      <nav className="crumbs" aria-label="breadcrumb">
        <a href="/">{( { en: 'Home', ur: 'ہوم', tr: 'Ana sayfa', bn: 'হোম' } as Record<string, string>)[language]}</a>
      </nav>

      <h1>{copy.h1}</h1>
      <p className="region-intro">{copy.intro}</p>

      <section className="siblings">
        <h2>{copy.ui.cities}</h2>
        <ul>{cities.map(c => (
          <li key={c.slug}><a href={`/${language}/bolge/${c.slug}/`}>{c.name}{c.count ? ` (${c.count})` : ''}</a></li>
        ))}</ul>
      </section>

      <main className="gallery" aria-label={country.name}>
        {ordered.map(p => p.photo ? (
          <a className="profile" key={p._id} href={`/p/${p.slug}`} aria-label={`${p.title} — ${copy.ui.viewProfile}`}>
            <img src={p.photo} alt={p.title} loading="lazy" decoding="async" />
            <span className="overlay"><span className="click-label">{p.title}</span></span>
          </a>
        ) : (
          <a className="profile profile-offline" key={p._id} href={`/p/${p.slug}`} aria-label={p.title}>
            <img src="/model-offline-placeholder.webp" alt="" loading="lazy" decoding="async" />
            <span className="offline-label">{p.title}</span>
          </a>
        ))}
        {ordered.length > 0 && Array.from({ length: (3 - ordered.length % 3) % 3 }, (_, i) => (
          <div className="profile profile-offline" key={`pad-${i}`} aria-hidden="true">
            <img src="/model-offline-placeholder.webp" alt="" loading="lazy" decoding="async" />
            <span className="offline-label">{( { en: 'Model Offline', ur: 'آف لائن', tr: 'Çevrimdışı', bn: 'অফলাইন' } as Record<string, string>)[language]}</span>
          </div>
        ))}
      </main>

      <section className="faq">
        <h2>{copy.faqTitle}</h2>
        {copy.faq.filter(([q]) => q).map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <p className="profile-back"><a href="/">← {( { en: 'All profiles', ur: 'تمام پروفائلز', tr: 'Tüm profiller', bn: 'সব প্রোফাইল' } as Record<string, string>)[language]}</a></p>
      <footer className="site-footer"><span>Free Video Chat Live</span></footer>
    </div>
  );
}
