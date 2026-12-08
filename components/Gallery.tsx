import { useEffect, useState } from 'react';
import { imgAttrs } from '../wix/media';
import { shuffledForSlot, SHUFFLE_INTERVAL } from '../lib/shuffle';
import { findMiraProfile, MIRA_INTRO } from '../lib/home-profile.mjs';
import { languages, languageCopy, siteUi } from '../lib/translations';
import LanguageMenu from './LanguageMenu';
import { homeCopy, homePath, blogPath } from '../lib/public-language.mjs';
import BlogSection from './BlogSection';
import { findBlogPost, findBlogPostForLanguage } from '../lib/blog';
import { supportCopy } from '../lib/support-copy.mjs';
import PublicProfiles, { destination, type PublicLanguage } from './PublicProfiles';
import { SupportLinks } from './SiteSupport';
export type Profile = { _id: string; title: string; slug?: string; photo: string; link: string; order: number; visible: boolean; actionType?: 'click' | 'whatsapp' };
export type GalleryData = { settings: { title: string; subtitle: string; pageTitle: string; backgroundColor: string; textColor: string; frameColor: string; useClick: boolean; adImage: string; adImageRatio: number; adLink: string }; profiles: Profile[] };
export default function Gallery({ initial, initialError, blogMode = 'hidden', blogSlug, blogLanguage = 'ur', blogPage = 1, renderedAt }: { initial: GalleryData | null; initialError: boolean; blogMode?: 'hidden' | 'preview' | 'listing' | 'article'; blogSlug?: string; blogLanguage?: 'ur' | 'en' | 'tr' | 'bn'; blogPage?: number; renderedAt?: number }) {
  const [data, setData] = useState(initial);
  const [slot, setSlot] = useState<number | null>(renderedAt === undefined ? null : Math.floor(renderedAt / SHUFFLE_INTERVAL));
  const [error, setError] = useState(initialError);
  const language: PublicLanguage = blogLanguage === 'bn' ? 'ur' : blogLanguage;
  const copy = languageCopy[language];
  const ui = siteUi[language];
  const direction = languages.find(item => item.id === language)?.dir ?? 'ltr';
  const publicCopy = homeCopy[language];
  const isHome = blogMode === 'preview' || blogMode === 'hidden';
  const homepage = supportCopy[language];
  const titleValue = data?.settings.title?.trim() || '';
  const subtitleValue = data?.settings.subtitle?.trim() || '';
  const customTitle = language === 'ur' && /[\u0600-\u06ff]/.test(titleValue) && titleValue !== publicCopy.title;
  const titleText = customTitle ? titleValue : isHome ? homepage.headline : publicCopy.title;
  const subtitleText = language === 'ur' && /[\u0600-\u06ff]/.test(subtitleValue) && !/اشتہار/.test(subtitleValue) ? subtitleValue : publicCopy.subtitle;
  const currentBlogPost = blogMode === 'article' ? findBlogPost(blogSlug) : undefined;
  const languagePath = (lang:string) => {
    if (blogMode === 'preview' || blogMode === 'hidden') return homePath(lang);
    const translated = currentBlogPost?.translationKey && findBlogPostForLanguage(currentBlogPost.translationKey,lang);
    return translated ? '/blog/'+translated.slug+'/' : blogPath(lang);
  };
  const visibleProfiles = data?.profiles.filter(profile => profile.visible !== false) ?? [];
  const miraProfile = isHome ? findMiraProfile(visibleProfiles) as Profile | undefined : undefined;
  const remaining = visibleProfiles.filter(profile => profile._id !== miraProfile?._id);
  const orderedProfiles = [...remaining].sort((a, b) => a.order - b.order || a._id.localeCompare(b._id));
  const withPhotos = orderedProfiles.filter(profile => !!profile.photo);
  const withoutPhotos = orderedProfiles.filter(profile => !profile.photo);
  const shuffled = slot === null ? remaining : [
    ...shuffledForSlot(withPhotos, slot, profile => profile._id),
    ...shuffledForSlot(withoutPhotos, slot, profile => profile._id),
  ];
  const cards = miraProfile ? [miraProfile, ...shuffled] : shuffled;
  useEffect(() => { document.documentElement.lang = language; document.documentElement.dir = direction; }, [language, direction]);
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
    <div className={isHome ? 'site-page chat-landing' : 'site-page'} lang={language} dir={direction} style={{ backgroundColor: data?.settings.backgroundColor || '#ffffff', color: data?.settings.textColor || '#c8102e' }}>
    <header className={isHome ? "site-header chat-home-header" : "site-header"}>
      <div className="site-toolbar">
        <a className="site-brand" href={isHome ? "/" : homePath(language)} aria-label="Free Video Chat Live — Home" dir="ltr">
          <img src="/favicon.svg?v=1" width="36" height="36" alt=""/>
          <span className="site-brand-wordmark"><span>FREE VIDEO</span><span className="site-brand-tagline">CHAT <span className="site-brand-live">LIVE</span></span></span>
        </a>
        {!isHome && <LanguageMenu language={language} pathFor={languagePath}/>}
      </div>
      <div className={isHome ? "hero-intro chat-home-intro" : "hero-intro"}>
        <div className="site-title">{blogMode === 'article' || blogMode === 'listing' ? <p className="site-heading">{titleText}</p> : <h1>{titleText}</h1>}</div>
        <p className="hero-subtitle">{isHome ? homepage.intro : subtitleText}</p>
        {miraProfile && <p className="chat-home-persona">{MIRA_INTRO}</p>}
        {!isHome && <span className="hero-tagline"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m4.5 10 3.2 3.2 7.6-7.6" strokeLinecap="round" strokeLinejoin="round"/></svg>{publicCopy.tagline}</span>}
      </div>
    </header>
    {error && <p className="status error" role="status">{ui.error}</p>}
    {!data && !error && <p className="gallery-message">{ui.loading}</p>}
    {isHome ? <main>{data && <PublicProfiles cards={cards} language={language} eager whatsappOnly showReport={false} />}</main> : <>
      {data && <PublicProfiles cards={cards} language={language} />}
      <BlogSection mode={blogMode} slug={blogSlug} language={blogLanguage} page={blogPage}/>
      <section className="reader-note" aria-labelledby="reader-note-title">
        <h2 id="reader-note-title">{copy.pleaseRead}</h2>
        <p>{copy.note}</p>
      </section>
      {data?.settings.adImage && <div className="ad-slot" aria-label={ui.adSpace}>
        <span className="ad-badge">{copy.ads}</span>
        {data.settings.adImage && <a className="ad-image-link" href={destination(data.settings.adLink) || undefined} target={data.settings.adLink ? '_blank' : undefined} rel={data.settings.adLink ? 'sponsored nofollow noopener noreferrer' : undefined} referrerPolicy="no-referrer" aria-label={data.settings.adLink ? ui.openAd : ui.adSpace}>
          <img {...imgAttrs(data.settings.adImage, '(max-width: 520px) 90vw, 640px', data.settings.adImageRatio)} alt={ui.adSpace} loading="lazy" decoding="async"/>
        </a>}
      </div>}
    </>}
    <footer className="site-footer">
      {!isHome && <><span>{titleText}</span><a className="site-footer-blog-link" href={blogPath(language)}>{publicCopy.blog}</a></>}
      <SupportLinks language={language} />
      {isHome && <a href="/legal/terms.html">{homepage.terms}</a>}
    </footer>
    {isHome && <p className="chat-landing-age">{homepage.homeAgeNote}</p>}
    {!isHome && <button className="back-top" aria-label={ui.backToTop} onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 20 10-10 10 10"/></svg></button>}
    </div>
  </>;
}
