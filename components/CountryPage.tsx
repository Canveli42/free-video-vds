import { useEffect } from 'react';
import PublicProfiles, { type PublicCard, type PublicLanguage } from './PublicProfiles';
import { SupportLinks } from './SiteSupport';
import LanguageMenu from './LanguageMenu';
import { homePath, blogPath, homeCopy, topicLabel } from '../lib/public-language.mjs';
import { languages } from '../lib/translations';

type Copy = { h1: string; intro: string; faqTitle: string; faq: string[][]; ui: Record<string, string> };

export default function CountryPage({ copy, country, cities, profiles, lang }: {
  copy: Copy; country: { code: string; name: string };
  cities: { slug: string; name: string; count: number }[]; profiles: PublicCard[]; lang: PublicLanguage;
}) {
  const language = lang;
  const t = homeCopy[language];
  const dir = languages.find(l => l.id === language)?.dir ?? 'ltr';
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
          <LanguageMenu language={language} pathFor={l=>`/${l}/video-chat/${country.code}/`}/>
        </div>
      </header>

      <nav className="crumbs" aria-label="breadcrumb">
        <a href={homePath(language)}>{t.home}</a>
      </nav>

      <section className="region-hero"><div><h1>{copy.h1}</h1><p className="region-intro">{copy.intro}</p></div><img src="/chat-region.svg" alt="" width="380" height="200" decoding="async" /></section>

      <section className="siblings">
        <h2>{copy.ui.cities}</h2>
        <ul>{cities.map(c => (
          <li key={c.slug}><a href={`/${language}/bolge/${c.slug}/`}>{c.name}{c.count ? ` (${c.count})` : ''}</a></li>
        ))}</ul>
      </section>

      <PublicProfiles cards={ordered} language={language} />

      <section className="faq">
        <h2>{copy.faqTitle}</h2>
        {copy.faq.filter(([q]) => q).map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <p className="profile-back"><a href={homePath(language)}>← {t.all}</a></p>
      <footer className="site-footer"><span>Free Video Chat Live</span><SupportLinks language={language} /></footer>
    </div>
  );
}
