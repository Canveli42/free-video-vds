import { useEffect, useState } from 'react';
import { languages, type LanguageId } from '../lib/translations';

type Card = { _id: string; slug: string; title: string; photo: string };

type Copy = { h1: string; intro: string; faqTitle: string; faq: string[][]; ui: Record<string, string> };

export default function RegionPage({ copy, city, profiles, siblings, lang }: {
  copy: Copy; city: { slug: string; name: string; country: string; countryName: string };
  profiles: Card[]; siblings: { slug: string; name: string }[]; lang: LanguageId;
}) {
  const [language, setLanguage] = useState<LanguageId>(lang);
  const dir = languages.find(l => l.id === language)?.dir ?? 'ltr';

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cas_site_language') as LanguageId | null;
      if (saved && languages.some(l => l.id === saved)) setLanguage(saved);
    } catch { /* varsayılan */ }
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
            <select aria-label="Dil" value={language} onChange={e => { const next = e.target.value as LanguageId; setLanguage(next); try { localStorage.setItem('cas_site_language', next); } catch { /* yedek */ } }}>
              {languages.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
            </select>
          </label>
        </div>
      </header>

      <nav className="crumbs" aria-label="breadcrumb">
        <a href="/">{( { en: 'Home', ur: 'ہوم', tr: 'Ana sayfa', bn: 'হোম' } as Record<string, string>)[language]}</a>
        {' › '}
        <a href={`/${language}/video-chat/${city.country}/`}>{city.countryName}</a>
      </nav>

      <h1>{copy.h1}</h1>
      <p className="region-intro">{copy.intro}</p>

      <main className="gallery" aria-label={city.name}>
        {ordered.length === 0 && <p className="gallery-message">{( { en: 'No profiles listed here yet.', ur: 'یہاں ابھی کوئی پروفائل نہیں۔', tr: 'Burada henüz profil yok.', bn: 'এখানে এখনো কোনো প্রোফাইল নেই।' } as Record<string, string>)[language]}</p>}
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

      {siblings.length > 0 && (
        <section className="siblings">
          <h2>{copy.ui.otherCities}</h2>
          <ul>{siblings.map(s => <li key={s.slug}><a href={`/${language}/bolge/${s.slug}/`}>{s.name}</a></li>)}</ul>
        </section>
      )}

      <section className="faq">
        <h2>{copy.faqTitle}</h2>
        {copy.faq.filter(([q]) => q).map(([q, a]) => (
          <details key={q}><summary>{q}</summary><p>{a}</p></details>
        ))}
      </section>

      <p className="profile-back"><a href="/">← {( { en: 'All profiles', ur: 'تمام پروفائلز', tr: 'Tüm profiller', bn: 'সব প্রোফাইল' } as Record<string, string>)[language]}</a></p>
      <footer className="site-footer"><span>Free Video Chat Live</span></footer>
    </div>
  );
}
