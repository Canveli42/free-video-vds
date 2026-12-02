import { useEffect } from 'react';
import PublicProfiles, { type PublicCard, type PublicLanguage } from './PublicProfiles';
import { SupportLinks } from './SiteSupport';
import LanguageMenu from './LanguageMenu';
import { homePath, blogPath, homeCopy, topicLabel } from '../lib/public-language.mjs';
import { languages } from '../lib/translations';
import { postsForCity } from '../lib/blog-links';


type Copy = {
  h1: string; intro: string; factsTitle: string; facts: string[][];
  localTitle: string; local: string[]; howToTitle: string; steps: string[];
  tipsTitle: string; tips: string[]; guidesTitle: string;
  faqTitle: string; faq: string[][]; ui: Record<string, string>;
};

const box: React.CSSProperties = { margin: '26px 0 0', maxWidth: 760 };

export default function RegionPage({ copy, city, profiles, siblings, lang }: {
  copy: Copy; city: { slug: string; name: string; country: string; countryName: string };
  profiles: PublicCard[]; siblings: { slug: string; name: string }[]; lang: PublicLanguage;
}) {
  const language = lang;
  const t = homeCopy[language];
  const dir = languages.find(l => l.id === language)?.dir ?? 'ltr';
  const guides = postsForCity(city.slug).filter(post=>(post.language||'ur')===language);

  useEffect(() => { document.documentElement.lang = language; document.documentElement.dir = dir; }, [language, dir]);

  const withPhotos = profiles.filter(p => p.photo);
  const withoutPhotos = profiles.filter(p => !p.photo);
  const ordered = [...withPhotos, ...withoutPhotos];

  return (
    <div className="site-page region-page" lang={language} dir={dir}>
      <header className="site-header">
        <div className="site-toolbar">
          <a className="site-brand" href={homePath(language)} aria-label="Free Video Chat Live — Home" dir="ltr">
            <img src="/favicon.svg?v=1" width="36" height="36" alt="" />
            <span className="site-brand-wordmark"><span>FREE VIDEO</span><span className="site-brand-tagline">CHAT <span className="site-brand-live">LIVE</span></span></span>
          </a>
          <LanguageMenu language={language} pathFor={l=>`/${l}/bolge/${city.slug}/`}/>
        </div>
      </header>

      <nav className="crumbs" aria-label="breadcrumb">
        <a href={homePath(language)}>{t.home}</a>{' › '}
        <a href={`/${language}/video-chat/${city.country}/`}>{city.countryName}</a>
      </nav>

      <section className="region-hero"><div><h1>{copy.h1}</h1><p className="region-intro">{copy.intro}</p></div><img src="/chat-region.svg" alt="" width="380" height="200" decoding="async" /></section>

      <PublicProfiles cards={ordered} language={language} />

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

      {guides.length > 0 && (
        <section className="siblings">
          <h2>{copy.guidesTitle}</h2>
          <ul>{guides.map(post => <li key={post.slug}><a href={`/blog/${post.slug}/`}>{post.title}</a></li>)}</ul>
        </section>
      )}

      {siblings.length > 0 && (
        <section className="siblings">
          <h2>{copy.ui.otherCities}</h2>
          <ul>{siblings.map(s => <li key={s.slug}><a href={`/${language}/bolge/${s.slug}/`}>{s.name}</a></li>)}</ul>
        </section>
      )}

      <section className="siblings">
        <h2>{t.more}</h2>
        <ul>
          <li><a href={blogPath(language)}>{t.allArticles}</a></li>
          <li><a href={`/${language}/video-chat/without-registration/`}>{topicLabel(language,'without-registration')}</a></li>
          <li><a href={`/${language}/video-chat/whatsapp/`}>{topicLabel(language,'whatsapp')}</a></li>
          <li><a href={`/${language}/video-chat/night/`}>{topicLabel(language,'night')}</a></li>
          <li><a href={`/${language}/video-chat/ladies/`}>{topicLabel(language,'ladies')}</a></li>
        </ul>
      </section>

      <section className="faq">
        <h2>{copy.faqTitle}</h2>
        {copy.faq.filter(([q]) => q).map(([q, a]) => (
          <details key={q}><summary>{q}</summary><p>{a}</p></details>
        ))}
      </section>

      <p className="profile-back"><a href={homePath(language)}>← {t.all}</a></p>
      <footer className="site-footer"><span>Free Video Chat Live</span><SupportLinks language={language} /></footer>
    </div>
  );
}
