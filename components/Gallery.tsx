import { useEffect, useState } from 'react';
import { imgAttrs } from '../wix/media';
import { SHUFFLE_INTERVAL } from '../lib/shuffle';
import { languages, languageCopy, siteUi } from '../lib/translations';
import { homeCopy, homePath, blogPath } from '../lib/public-language.mjs';
import type { ReactNode } from 'react';
import { supportCopy } from '../lib/support-copy.mjs';
import PublicProfiles, { destination, hasWebLink, type PublicLanguage } from './PublicProfiles';
import { useIndiaLabels, type IndiaView } from './IndiaLanguage';
import { SupportLinks } from './SiteSupport';
export type Profile = { _id: string; title: string; slug?: string; photo: string; link: string; order: number; visible: boolean; manual?: boolean; actionType?: 'click' | 'whatsapp' };
export type GalleryData = { settings: { title: string; subtitle: string; pageTitle: string; backgroundColor: string; textColor: string; frameColor: string; useClick: boolean; adImage: string; adImageRatio: number; adLink: string }; profiles: Profile[] };
export default function Gallery({ initial, initialError, blogMode = 'hidden', blogContent, blogLanguage = 'ur', renderedAt, india }: { india?: IndiaView; initial: GalleryData | null; initialError: boolean; blogMode?: 'hidden' | 'preview' | 'listing' | 'article'; blogContent?: ReactNode; blogLanguage?: 'ur' | 'en' | 'tr' | 'bn'; renderedAt?: number }) {
  const [data, setData] = useState(initial);
  const [slot, setSlot] = useState<number | null>(renderedAt === undefined ? null : Math.floor(renderedAt / SHUFFLE_INTERVAL));
  const [error, setError] = useState(initialError);
  const language: PublicLanguage = blogLanguage === 'bn' ? 'ur' : blogLanguage;
  const copy = languageCopy[language];
  const ui = siteUi[language];
  const direction = languages.find(item => item.id === language)?.dir ?? 'ltr';
  const publicCopy = homeCopy[language];
  const isHome = blogMode === 'preview' || blogMode === 'hidden';
  const homepage = india?.support || supportCopy[language];
  const titleValue = data?.settings.title?.trim() || '';
  const subtitleValue = data?.settings.subtitle?.trim() || '';
  const customTitle = language === 'ur' && /[\u0600-\u06ff]/.test(titleValue) && titleValue !== publicCopy.title;
  const titleText = customTitle ? titleValue : publicCopy.title;
  const subtitleText = language === 'ur' && /[\u0600-\u06ff]/.test(subtitleValue) && !/اشتہار/.test(subtitleValue) ? subtitleValue : publicCopy.subtitle;
  const visibleProfiles = data?.profiles.filter(profile => profile.visible) ?? [];
  const cards = visibleProfiles;
  const pageLanguage = india?.lang || language;
  const hasExternalContact = isHome && cards.some(hasWebLink);
  const contactHint = pageLanguage === 'tr' ? 'İletişim bağlantısını açmak için bir profile dokun'
    : pageLanguage === 'en' ? 'Tap a profile to open its contact link'
    : pageLanguage === 'ur' ? 'رابطے کا لنک کھولنے کے لیے کسی پروفائل پر ٹیپ کریں' : homepage.open;
  useEffect(() => { document.documentElement.lang = pageLanguage; document.documentElement.dir = direction; }, [pageLanguage, direction]);
  useIndiaLabels(india);
  useEffect(() => {
    let active = true, loading = false, boundaryTimer = 0;
    const syncSlot = () => setSlot(Math.floor(Date.now() / SHUFFLE_INTERVAL));
    const refresh = async () => {
      if (loading || document.visibilityState !== 'visible') return; loading = true;
      try {
        const r = await fetch(isHome ? '/api/gallery?view=home' : '/api/gallery');
        if (!r.ok) throw new Error();
        const next: GalleryData = await r.json();
        if (!active) return;
        setData(next); setError(false);
        syncSlot();
      } catch { if (active) setError(true); } finally { loading = false; }
    };
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      syncSlot();
      void refresh();
    };
    const scheduleBoundary = () => {
      boundaryTimer = window.setTimeout(() => {
        syncSlot();
        scheduleBoundary();
      }, SHUFFLE_INTERVAL - (Date.now() % SHUFFLE_INTERVAL));
    };
    const poll = window.setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', onVisible);
    syncSlot();
    if (!initial) void refresh();
    scheduleBoundary();
    return () => { active = false; clearInterval(poll); clearTimeout(boundaryTimer); document.removeEventListener('visibilitychange', onVisible); };
  }, [isHome]);
  // Page titles are rendered by the server, consistently with canonical and social metadata.
  return <>
    <div className={isHome ? 'site-page chat-landing' : 'site-page'} lang={pageLanguage} data-india={india ? "true" : undefined} dir={direction} style={{ backgroundColor: data?.settings.backgroundColor || '#ffffff', color: data?.settings.textColor || '#c8102e' }}>
    <header className={isHome ? "site-header chat-home-header" : "site-header"}>
      <div className="site-toolbar">
        <a className="site-brand" href={isHome ? "/" : homePath(language)} aria-label={'Free Video Chat Live — ' + (india?.ui.home || publicCopy.home)} dir="ltr">
          <img src="/favicon.svg?v=1" width="36" height="36" alt=""/>
          <span className="site-brand-wordmark"><span>FREE HOT VIDEO</span><span className="site-brand-tagline">CHAT <span className="site-brand-live">LIVE</span></span></span>
        </a>
        {isHome && <a className="telegram-follow" href="https://t.me/freehotvideochat" target="_blank" rel="noopener noreferrer" dir={direction}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M21.9 4.5 18.6 20c-.3 1.2-1 1.5-2 .8l-5.1-3.7-2.5 2.4c-.3.3-.5.5-1 .5l.4-5.2 9.4-8.5c.4-.4-.1-.6-.6-.3L5.6 13.3l-5-1.6c-1.1-.3-1.1-1.1.3-1.6l19.5-7.5c.9-.3 1.7.2 1.5 1.9Z"/>
          </svg>
          <span>{homepage.telegramFollow}</span>
        </a>}
      </div>
      {!isHome && <div className="hero-intro">
        <div className="site-title"><p className="site-heading">{titleText}</p></div>
        <p className="hero-subtitle">{subtitleText}</p>
        <span className="hero-tagline"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m4.5 10 3.2 3.2 7.6-7.6" strokeLinecap="round" strokeLinejoin="round"/></svg>{publicCopy.tagline}</span>
      </div>}
    </header>
    {error && <p className="status error" role="status">{india?.ui.error || ui.error}</p>}
    {!data && !error && <p className="gallery-message">{india?.ui.loading || ui.loading}</p>}
    {isHome ? <main>
      <h1 className="chat-home-flame-title">
        <span aria-hidden="true">🔥</span><span>{india?.ui.heading || 'FREE HOT VIDEO CHAT LIVE'}</span><span aria-hidden="true">🔥</span>
      </h1>
      {data && <>
        <p className="chat-list-count">
          <span>{homepage.onlineList}</span>
          <span aria-hidden="true"> · </span>
          <strong>{cards.length} {cards.length === 1 ? homepage.oneProfile : homepage.manyProfiles}</strong>
        </p>
        <PublicProfiles cards={cards} language={language} india={india} eager whatsappOnly showHeading={false} />
      </>}
    </main> : <>
      {data && <PublicProfiles cards={cards} language={language} />}
      {blogContent}
      <section className="reader-note" aria-labelledby="reader-note-title">
        <h2 id="reader-note-title">{copy.pleaseRead}</h2>
        <p>{copy.note}</p>
      </section>
      {data?.settings.adImage && <div className="ad-slot" aria-label={ui.adSpace}>
        <span className="ad-badge">{copy.ads}</span>
        {data.settings.adImage && <a className="ad-image-link" href={destination(data.settings.adLink) || undefined} target={data.settings.adLink ? '_blank' : undefined} rel={data.settings.adLink ? 'sponsored nofollow noopener noreferrer' : undefined} referrerPolicy="no-referrer" aria-label={data.settings.adLink ? ui.openAd : ui.adSpace}>
          <img {...imgAttrs(data.settings.adImage, '(max-width: 520px) 90vw, 640px', data.settings.adImageRatio > 0 ? 1 / data.settings.adImageRatio : 1)} alt={ui.adSpace} loading="lazy" decoding="async"/>
        </a>}
      </div>}
    </>}
    <footer className="site-footer">
      {!isHome && <><span>{titleText}</span><a className="site-footer-blog-link" href={blogPath(language)}>{publicCopy.blog}</a></>}
      <SupportLinks language={language} india={india} />
      {isHome && <a href="/legal/terms.html">{homepage.terms}</a>}
    </footer>
    {isHome && <p className="chat-landing-age">{hasExternalContact ? '18+' : homepage.homeAgeNote}</p>}
    {isHome && cards.length > 0 && <p className="chat-tap-hint">{hasExternalContact ? contactHint : homepage.tapToChat}</p>}
    {!isHome && <button className="back-top" aria-label={ui.backToTop} onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 20 10-10 10 10"/></svg></button>}
    </div>
  </>;
}
