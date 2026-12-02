import { useEffect } from 'react';
import PublicProfiles, { type PublicCard, type PublicLanguage } from './PublicProfiles';
import { SupportLinks } from './SiteSupport';
import LanguageMenu from './LanguageMenu';
import { homePath, blogPath, homeCopy, topicLabel } from '../lib/public-language.mjs';
import { languages } from '../lib/translations';
import { postsForIntent } from '../lib/blog-links';

type Copy = {
  h1: string; intro: string; stepsTitle: string; steps: string[];
  mistakes: string; mistakesList: string[]; relatedTitle: string;
  faqTitle: string; faq: string[][]; ui: Record<string, string>;
};

const box: React.CSSProperties = { margin: '26px 0 0', maxWidth: 760 };

export default function IntentPage({ intent, copy, profiles, lang }: { intent: string; copy: Copy; profiles: PublicCard[]; lang: PublicLanguage }) {
  const language = lang;
  const t = homeCopy[language];
  const dir = languages.find(l => l.id === language)?.dir ?? 'ltr';
  const guides = postsForIntent(copy.h1).filter(post=>(post.language||'ur')===language);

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
          <LanguageMenu language={language} pathFor={l=>`/${l}/video-chat/${intent}/`}/>
        </div>
      </header>

      <nav className="crumbs" aria-label="breadcrumb">
        <a href={homePath(language)}>{t.home}</a>{' › '}<span aria-current="page">{copy.h1}</span>
      </nav>

      <h1>{copy.h1}</h1>
      <p className="region-intro">{copy.intro}</p>

      <PublicProfiles cards={ordered} language={language} />

      <section className="faq" style={box}>
        <h2>{copy.stepsTitle}</h2>
        <ol style={{ margin: '10px 0 0', paddingInlineStart: 20, fontSize: 14, lineHeight: 1.9, color: '#c9c9c9' }}>
          {copy.steps.map((step, i) => <li key={i}>{step}</li>)}
        </ol>
      </section>

      <section className="faq" style={box}>
        <h2>{copy.mistakes}</h2>
        <ul style={{ margin: '10px 0 0', paddingInlineStart: 20, fontSize: 14, lineHeight: 1.9, color: '#c9c9c9' }}>
          {copy.mistakesList.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      </section>

      {guides.length > 0 && (
        <section className="siblings">
          <h2>{t.detailed}</h2>
          <ul>{guides.map(post => <li key={post.slug}><a href={`/blog/${post.slug}/`}>{post.title}</a></li>)}</ul>
        </section>
      )}

      <section className="siblings">
        <h2>{copy.relatedTitle}</h2>
        <ul>
          <li><a href={blogPath(language)}>{t.allArticles}</a></li>
          <li><a href={`/${language}/video-chat/pk/`}>{t.countryCities}</a></li>
          <li><a href={`/${language}/video-chat/ladies/`}>{topicLabel(language,'ladies')}</a></li>
          <li><a href={`/${language}/video-chat/night/`}>{topicLabel(language,'night')}</a></li>
          <li><a href={`/${language}/video-chat/girls-number/`}>{topicLabel(language,'girls-number')}</a></li>
          <li><a href={`/${language}/video-chat/whatsapp/`}>{topicLabel(language,'whatsapp')}</a></li>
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
