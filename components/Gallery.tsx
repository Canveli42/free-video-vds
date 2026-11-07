import { useEffect, useRef, useState } from 'react';
import { imgAttrs } from '../wix/media';
import { shuffledForSlot, SHUFFLE_INTERVAL } from '../lib/shuffle';
import { detectLanguage, languages, languageCopy, offlineLabel, whatsappLabel, siteUi, type LanguageId } from '../lib/translations';
import BlogSection from './BlogSection';
import { findBlogPost } from '../lib/blog';
export type Profile = { _id: string; title: string; photo: string; link: string; order: number; visible: boolean; actionType?: 'click' | 'whatsapp' };
export type GalleryData = { settings: { title: string; subtitle: string; pageTitle: string; backgroundColor: string; textColor: string; frameColor: string; useClick: boolean; adImage: string; adImageRatio: number; adLink: string }; profiles: Profile[] };
export function WhatsAppIcon() { return <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 .8A15 15 0 0 0 3 23.3L.9 31l7.9-2.1A15.2 15.2 0 1 0 16 .8Zm0 27.5a12.5 12.5 0 0 1-6.4-1.8l-.5-.3-4.7 1.3 1.3-4.6-.3-.5A12.5 12.5 0 1 1 16 28.3Zm6.8-9.4c-.4-.2-2.3-1.1-2.6-1.3-.4-.1-.6-.2-.9.2l-1.2 1.4c-.2.3-.4.3-.8.1a10.2 10.2 0 0 1-5.1-4.5c-.4-.7.4-.7 1.2-2.3.1-.2 0-.5 0-.7l-1.2-2.7c-.3-.7-.6-.6-.9-.6h-.8c-.3 0-.7.1-1 .5a4.3 4.3 0 0 0-1.3 3.1c0 1.8 1.4 3.6 1.6 3.8.2.2 2.7 4.1 6.5 5.8 2.4 1 3.4 1.1 4.6.9.8-.1 2.3-.9 2.6-1.8.3-.8.3-1.6.2-1.8-.1-.2-.3-.3-.7-.5Z"/></svg>; }
function FireIcon({ side }: { side: 'left' | 'right' }) { return <svg className={`title-flame title-flame-${side}`} viewBox="0 0 48 58" aria-hidden="true"><path fill="#ff4a1c" d="M24 1C21 12 8 18 9 32 4 43 12 57 24 57c14 0 21-13 16-25-3-7-8-10-9-20-3 4-4 8-4 11C22 18 22 9 24 1Z"/><path fill="#ff9b1c" d="M25 19c-2 8-11 11-10 22 0 8 4 13 10 13 8 0 12-7 10-14-1-5-5-7-5-13-2 3-3 5-3 7-2-4-2-9-2-15Z"/><path fill="#ffe36a" d="M25 34c-2 5-5 7-5 12 0 4 2 7 5 7 4 0 6-3 6-7 0-3-2-5-3-8-1 2-2 3-2 4-1-2-1-5-1-8Z"/></svg>; }
function destination(value: string) { try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : null; } catch { return null; } }
function trackProfileClick(profileId: string) {
  const payload = JSON.stringify({ profileId });
  try {
    const queued = navigator.sendBeacon('/api/profile-click', new Blob([payload], { type: 'application/json' }));
    if (queued) return;
  } catch { /* Fall through to a keepalive request. */ }
  void fetch('/api/profile-click', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
}
export default function Gallery({ initial, initialError, blogMode = 'hidden', blogSlug, blogLanguage = 'ur' }: { initial: GalleryData | null; initialError: boolean; blogMode?: 'hidden' | 'preview' | 'listing' | 'article'; blogSlug?: string; blogLanguage?: 'ur' | 'en' | 'tr' | 'bn' }) {
  const isBlogPage = blogMode === 'article' || blogMode === 'listing';
  const blogHomeLabel = ({tr:'Ana sayfa',en:'Home',ur:'ہوم',bn:'হোম'})[blogLanguage];
  const [data, setData] = useState(initial);
  const [cards, setCards] = useState(initial?.profiles.filter(p => p.visible) ?? []);
  const [error, setError] = useState(initialError);
  const [language, setLanguage] = useState<LanguageId>('en');
  const dataRef = useRef(initial);
  const copy = languageCopy[language];
  const ui = siteUi[language];
  const direction = languages.find(item => item.id === language)?.dir ?? 'ltr';
  const titleValue = data?.settings.title?.trim() ?? '';
  const subtitleValue = data?.settings.subtitle?.trim() ?? '';
  const pageTitleValue = data?.settings.pageTitle?.trim() || titleValue;
  const normalizedTitle = titleValue.toLocaleLowerCase('tr-TR').replace(/[^a-z0-9ığüşöç]/g, '');
  const normalizedSubtitle = subtitleValue.toLocaleLowerCase('tr-TR').replace(/[^a-z0-9ığüşöç]/g, '');
  const normalizedPageTitle = pageTitleValue.toLocaleLowerCase('tr-TR').replace(/[^a-z0-9ığüşöç]/g, '');
  // Match the default heading even when the CMS adds punctuation or emoji.
  const isAgencyHeading = !normalizedTitle || normalizedTitle.startsWith('casajans');
  const isModelsHeading = !normalizedSubtitle || normalizedSubtitle.startsWith('modelajans');
  const isHomeTitle = normalizedTitle === 'freehotvideochat';
  const isHomeSubtitle = normalizedSubtitle === 'meetourhotmodels';
  const siteTabTitle = normalizedPageTitle === 'freehotvideochat' ? (blogMode === 'article' || blogMode === 'listing' ? 'Free Video Chat Live' : 'Free Video Chat Live | Browse Profiles') : normalizedPageTitle.startsWith('casajans') ? copy.agency : pageTitleValue;
  const currentBlogPost = blogMode === 'article' ? findBlogPost(blogSlug) : undefined;
  const tabTitle = blogMode === 'listing' ? `${({en:'English blog',ur:'بلاگ',tr:'Türkçe blog',bn:'বাংলা ব্লগ'})[blogLanguage]} | ${siteTabTitle}` : currentBlogPost ? `${currentBlogPost.title} | ${siteTabTitle}` : siteTabTitle;
  const titleText = isHomeTitle ? copy.homeTitle : isAgencyHeading ? copy.agency : titleValue;
  const subtitleText = isHomeSubtitle ? copy.homeSubtitle : isModelsHeading ? copy.models : subtitleValue;
  useEffect(() => {
    try {
      const saved = localStorage.getItem('cas_site_language') as LanguageId | null;
      if (saved && languages.some(item => item.id === saved)) setLanguage(saved);
      else setLanguage(detectLanguage(navigator.languages?.length ? navigator.languages : [navigator.language]));
    } catch { /* Keep English when browser storage is unavailable. */ }
  }, []);
  useEffect(() => { document.documentElement.lang = blogMode === 'article' || blogMode === 'listing' ? blogLanguage : language; }, [language, blogMode, blogLanguage]);
  useEffect(() => {
    if (isBlogPage) return;
    let active = true, loading = false, lastSlot = Math.floor(Date.now() / SHUFFLE_INTERVAL), boundaryTimer = 0;
    const slotNow = () => Math.floor(Date.now() / SHUFFLE_INTERVAL);
    const syncOrder = (profiles: Profile[], slot = slotNow()) => {
      const base = profiles.filter(p => p.visible).sort((a, b) => a.order - b.order || a._id.localeCompare(b._id));
      const online = base.filter(p => !!p.photo);
      const offline = base.filter(p => !p.photo);
      setCards([...shuffledForSlot(online, slot, p => p._id), ...shuffledForSlot(offline, slot, p => p._id)]);
      lastSlot = slot;
    };
    const refresh = async () => {
      if (loading || document.visibilityState !== 'visible') return; loading = true;
      try {
        const r = await fetch('/api/gallery');
        if (!r.ok) throw new Error();
        const next: GalleryData = await r.json();
        if (!active) return;
        dataRef.current = next;
        setData(next); setError(false);
        syncOrder(next.profiles);
      } catch { if (active) setError(true); } finally { loading = false; }
    };
    const onVisible = () => { if (document.visibilityState === 'visible') { const slot = slotNow(); if (slot !== lastSlot && dataRef.current) syncOrder(dataRef.current.profiles, slot); void refresh(); } };
    const scheduleBoundary = () => { boundaryTimer = window.setTimeout(() => { const slot = slotNow(); if (slot !== lastSlot && dataRef.current) syncOrder(dataRef.current.profiles, slot); scheduleBoundary(); }, SHUFFLE_INTERVAL - (Date.now() % SHUFFLE_INTERVAL) + 50); };
    const poll = window.setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', onVisible);
    if (initial) syncOrder(initial.profiles); else void refresh();
    scheduleBoundary();
    return () => { active = false; clearInterval(poll); clearTimeout(boundaryTimer); document.removeEventListener('visibilitychange', onVisible); };
  }, [isBlogPage]);
  // Page titles are rendered by the server, consistently with canonical and social metadata.
  return <>
    <div className={`site-page${isBlogPage ? ' site-page-blog' : ''}`} lang={isBlogPage ? blogLanguage : language} dir={isBlogPage ? (blogLanguage === 'ur' ? 'rtl' : 'ltr') : direction} style={{ backgroundColor: data?.settings.backgroundColor || '#ffffff', color: data?.settings.textColor || '#c8102e' }}>
    <header className="site-header">
      <div className="site-toolbar">
        <a className="site-brand" href="/" aria-label="Free Video Chat Live — Home" dir="ltr">
          <img src="/favicon.svg?v=1" width="36" height="36" alt=""/>
          <span className="site-brand-wordmark"><span>FREE VIDEO</span><span className="site-brand-tagline">CHAT <span className="site-brand-live">LIVE</span></span></span>
        </a>
      <>{isBlogPage ? <a className="blog-home-link" href="/">{blogHomeLabel}</a> : <label className="language-picker"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg><span className="visually-hidden">{ui.language}</span><select aria-label={ui.language} value={language} onChange={e => { const next = e.target.value as LanguageId; setLanguage(next); try { localStorage.setItem('cas_site_language', next); } catch { /* Language still changes for this visit. */ } }}>{languages.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select><span className="language-chevron" aria-hidden="true">⌄</span></label>}</>
      </div>
      {!isBlogPage && <><div className="site-title"><FireIcon side="left"/>{blogMode === 'article' || blogMode === 'listing' ? <p className="site-heading">{titleText}</p> : <h1>{titleText}</h1>}<FireIcon side="right"/></div><p>{subtitleText}</p></>}
    </header>
    {!isBlogPage && <>{error && <p className="status error" role="status">{ui.error}</p>}
    {!data && !error && <p className="gallery-message">{ui.loading}</p>}
    {data && cards.length === 0 && <p className="gallery-message">{ui.empty}</p>}
    <main className="gallery" aria-label={copy.portfolio} style={{ backgroundColor: data?.settings.frameColor || '#d21025', borderColor: data?.settings.frameColor || '#d21025' }}>{cards.map((profile, index) => {
      const isOffline = !profile.photo;
      const href = isOffline ? null : destination(profile.link), Tag = href ? 'a' : 'div';
      const showClick = profile.actionType === 'click' || (profile.actionType !== 'whatsapp' && data?.settings.useClick === true);
      return <Tag className={`profile${isOffline ? ' profile-offline' : ''}`} key={profile._id} style={{ animationDelay: `${index * 0.3}s` }} onClick={href ? () => trackProfileClick(profile._id) : undefined} {...(href ? { href, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${profile.title || copy.portfolio} — ${ui.openProfile}` } : { 'aria-disabled': true })}>
        {isOffline ? <><img src="/model-offline-placeholder.webp" alt="" loading="lazy" decoding="async"/><span className="offline-label">{offlineLabel[language]}</span></> : <img {...imgAttrs(profile.photo, '33vw', 7 / 6)} loading={index < 3 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'auto'} style={{ animationDelay: `${index * 0.3}s` }} alt={profile.title || ui.photoMissing}/>}
        {!isOffline && <span className={`overlay${showClick ? ' click-mode' : ''}`}>{showClick ? <span className="click-label" style={{ animationDelay: `${index * 0.3}s` }}>{copy.click}</span> : <span className={`whatsapp-label${language === 'en' ? '' : ' whatsapp-label-translated'}`} style={{ animationDelay: `${index * 0.3}s` }}>{whatsappLabel[language]}<WhatsAppIcon/></span>}</span>}
      </Tag>;
    })}{cards.length > 0 && Array.from({ length: (3 - cards.length % 3) % 3 }, (_, index) => <div className="profile profile-offline" key={`offline-${index}`} aria-hidden="true"><img src="/model-offline-placeholder.webp" alt="" loading="lazy" decoding="async"/><span className="offline-label">{offlineLabel[language]}</span></div>)}</main></>}
    {isBlogPage ? <main className="blog-main"><BlogSection mode={blogMode} slug={blogSlug} language={blogLanguage}/></main> : <BlogSection mode={blogMode} slug={blogSlug} language={blogLanguage}/>}
    {!isBlogPage && <section className="reader-note" aria-labelledby="reader-note-title">
      <h2 id="reader-note-title">{copy.pleaseRead}</h2>
      <p>{copy.note}</p>
    </section>}
    {data?.settings.adImage && <div className="ad-slot" aria-label={ui.adSpace}>
      <span className="ad-badge">{copy.ads}</span>
      {data.settings.adImage && <a className="ad-image-link" href={destination(data.settings.adLink) || undefined} target={data.settings.adLink ? '_blank' : undefined} rel={data.settings.adLink ? 'sponsored nofollow noopener noreferrer' : undefined} referrerPolicy="no-referrer" aria-label={data.settings.adLink ? ui.openAd : ui.adSpace}>
        <img {...imgAttrs(data.settings.adImage, '(max-width: 520px) 90vw, 640px', data.settings.adImageRatio)} alt={ui.adSpace} loading="lazy" decoding="async"/>
      </a>}
    </div>}
    <footer className="site-footer"><span>{isBlogPage ? 'Free Video Chat Live' : titleText}</span><a className="site-footer-blog-link" href="/blog/" lang="ur">اردو بلاگ</a><a className="site-footer-blog-link" href="/blog/en/" lang="en">English blog</a><a className="site-footer-blog-link" href="/blog/tr/" lang="tr">Türkçe blog</a><a className="site-footer-blog-link" href="/blog/bn/" lang="bn">বাংলা ব্লগ</a></footer>
    <button className="back-top" aria-label={ui.backToTop} onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 20 10-10 10 10"/></svg></button>
    </div>
  </>;
}


