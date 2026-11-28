import { useEffect } from 'react';
import { languages, type LanguageId } from '../lib/translations';

type Card = { _id: string; slug: string; title: string; photo: string };

type Copy = {
  h1: string; intro: string; factsTitle: string; facts: string[][];
  localTitle: string; local: string[]; howToTitle: string; steps: string[];
  tipsTitle: string; tips: string[]; guidesTitle: string;
  faqTitle: string; faq: string[][]; ui: Record<string, string>;
};

const box: React.CSSProperties = { margin: '26px 0 0', maxWidth: 760 };

export default function RegionPage({ copy, city, profiles, siblings, lang }: {
  copy: Copy; city: { slug: string; name: string; country: string; countryName: string };
  profiles: Card[]; siblings: { slug: string; name: string }[]; lang: LanguageId;
}) {
  const language: LanguageId = 'ur';
  const dir = languages.find(l => l.id === language)?.dir ?? 'ltr';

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
        </div>
      </header>

      <nav className="crumbs" aria-label="breadcrumb">
        <a href="/">{( { en: 'Home', ur: 'ہوم', tr: 'Ana sayfa', bn: 'হোম' } as Record<string, string>)[language]}</a>
        {' › '}
        <a href={`/${language}/video-chat/${city.country}/`}>{city.countryName}</a>
      </nav>

      <section className="region-hero"><div><h1>{copy.h1}</h1><p className="region-intro">{copy.intro}</p></div><img src="/chat-region.svg" alt="" width="380" height="200" decoding="async" /></section>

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

      {copy.facts.length > 0 && (
        <section className="faq" style={box}>
          <h2>{copy.factsTitle}</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: '10px 0 0', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {copy.facts.map(([label, value]) => (
              <li key={label} style={{ border: '1px solid #3c3c3c', borderRadius: 10, padding: '8px 12px', fontSize: 12, lineHeight: 1.6 }}>
                <strong style={{ display: 'block', fontSize: 11, color: '#9b9b9b', marginBottom: 3 }}>{label}</strong>
                {value}
              </li>
            ))}
          </ul>
        </section>
      )}

      {copy.local.length > 0 && (
        <section className="faq" style={box}>
          <h2>{copy.localTitle}</h2>
          {copy.local.map((paragraph, i) => <p key={i} style={{ margin: '10px 0 0' }}>{paragraph}</p>)}
        </section>
      )}

      <section className="faq" style={box}>
        <h2>{copy.howToTitle}</h2>
        <ol style={{ margin: '10px 0 0', paddingInlineStart: 20, fontSize: 14, lineHeight: 1.9, color: '#c9c9c9' }}>
          {copy.steps.map((step, i) => <li key={i}>{step}</li>)}
        </ol>
      </section>

      {copy.tips.length > 0 && (
        <section className="faq" style={box}>
          <h2>{copy.tipsTitle}</h2>
          <ul style={{ margin: '10px 0 0', paddingInlineStart: 20, fontSize: 14, lineHeight: 1.9, color: '#c9c9c9' }}>
            {copy.tips.map((tip, i) => <li key={i}>{tip}</li>)}
          </ul>
        </section>
      )}

      {siblings.length > 0 && (
        <section className="siblings">
          <h2>{copy.ui.otherCities}</h2>
          <ul>{siblings.map(s => <li key={s.slug}><a href={`/${language}/bolge/${s.slug}/`}>{s.name}</a></li>)}</ul>
        </section>
      )}

      <section className="siblings">
        <h2>{copy.guidesTitle}</h2>
        <ul>
          <li><a href="/blog/">{( { en: 'Guides and articles', ur: 'رہنمائی اور تحریریں', tr: 'Rehberler', bn: 'নির্দেশিকা' } as Record<string, string>)[language]}</a></li>
          <li><a href={`/${language}/video-chat/without-registration/`}>{( { en: 'Without registration', ur: 'بغیر رجسٹریشن', tr: 'Kayıtsız', bn: 'রেজিস্ট্রেশন ছাড়া' } as Record<string, string>)[language]}</a></li>
          <li><a href={`/${language}/video-chat/whatsapp/`}>{( { en: 'On WhatsApp', ur: 'واٹس ایپ پر', tr: 'WhatsApp üzerinden', bn: 'হোয়াটসঅ্যাপে' } as Record<string, string>)[language]}</a></li>
          <li><a href={`/${language}/video-chat/night/`}>{( { en: 'Night hours', ur: 'رات کے اوقات', tr: 'Gece saatleri', bn: 'রাতের সময়' } as Record<string, string>)[language]}</a></li>
        </ul>
      </section>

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
