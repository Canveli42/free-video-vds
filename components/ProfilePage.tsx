import { useEffect, useState } from 'react';
import { WhatsAppIcon } from './Gallery';
import { languages, type LanguageId } from '../lib/translations';

type ProfileView = {
  _id: string; name?: string; label?: string; age?: number; photo: string; link: string;
  actionType?: 'click' | 'whatsapp'; bio: Record<string, string>;
};

type CityRef = { slug: string; name: string; country: string } | null;

function track(profileId: string) {
  const payload = JSON.stringify({ profileId });
  try { if (navigator.sendBeacon('/api/profile-click', new Blob([payload], { type: 'application/json' }))) return; } catch { /* yedek istek */ }
  void fetch('/api/profile-click', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
}

export default function ProfilePage({ profile, city, lang }: { profile: ProfileView; city: CityRef; lang: LanguageId }) {
  const [language, setLanguage] = useState<LanguageId>(lang);
  const dir = languages.find(l => l.id === language)?.dir ?? 'ltr';
  const isWhatsApp = profile.actionType !== 'click';
  const title = profile.name || profile.label || 'Model';
  const cta = isWhatsApp
    ? ({ en: 'Start video chat', ur: 'ویڈیو چیٹ شروع کریں', tr: 'Görüntülü sohbet başlat', bn: 'ভিডিও চ্যাট শুরু করুন' } as Record<string, string>)[language]
    : ({ en: 'Open profile', ur: 'پروفائل کھولیں', tr: 'Profili aç', bn: 'প্রোফাইল খুলুন' } as Record<string, string>)[language];

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cas_site_language') as LanguageId | null;
      if (saved && languages.some(l => l.id === saved)) setLanguage(saved);
    } catch { /* varsayılan dil kalır */ }
  }, []);

  useEffect(() => { document.documentElement.lang = language; document.documentElement.dir = dir; }, [language, dir]);

  const bio = profile.bio?.[language] || profile.bio?.en || '';

  return (
    <div className="site-page profile-page" lang={language} dir={dir}>
      <header className="site-header">
        <div className="site-toolbar">
          <a className="site-brand" href="/" aria-label="Free Video Chat Live — Home" dir="ltr">
            <img src="/favicon.svg?v=1" width="36" height="36" alt="" />
            <span className="site-brand-wordmark"><span>FREE VIDEO</span><span className="site-brand-tagline">CHAT <span className="site-brand-live">LIVE</span></span></span>
          </a>
          <label className="language-picker">
            <select aria-label="Dil" value={language} onChange={e => { const next = e.target.value as LanguageId; setLanguage(next); try { localStorage.setItem('cas_site_language', next); } catch { /* dil yine değişir */ } }}>
              {languages.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
            </select>
          </label>
        </div>
      </header>

      <nav className="crumbs" aria-label="breadcrumb">
        <a href="/">{( { en: 'Home', ur: 'ہوم', tr: 'Ana sayfa', bn: 'হোম' } as Record<string, string>)[language]}</a>
        {city && <> › <a href={`/${language}/bolge/${city.slug}/`}>{city.name}</a></>}
      </nav>

      <article className="pf-card">
        <div className="pf-hero">
          {profile.photo
            ? <img src={profile.photo} alt={title} fetchPriority="high" />
            : <img src="/model-offline-placeholder.webp" alt="" />}
          <div className="pf-shade" />
          <div className="pf-id">
            <h1>{title}</h1>
            <p className="pf-meta">
              {profile.age && <span className="pf-age">{profile.age}</span>}
              {city && <a className="pf-city" href={`/${language}/bolge/${city.slug}/`}>{city.name}</a>}
            </p>
          </div>
        </div>

        <div className="pf-body">
          <p className="pf-desc">{bio}</p>
          {profile.link && (
            <a className={`pf-cta${isWhatsApp ? '' : ' pf-cta-link'}`} href={profile.link} target="_blank" rel="noopener noreferrer" onClick={() => track(profile._id)}>
              {isWhatsApp && <WhatsAppIcon />}
              <span>{cta}</span>
            </a>
          )}
        </div>
      </article>

      <p className="profile-back"><a href="/">← {( { en: 'All profiles', ur: 'تمام پروفائلز', tr: 'Tüm profiller', bn: 'সব প্রোফাইল' } as Record<string, string>)[language]}</a></p>

      <footer className="site-footer"><span>Free Video Chat Live</span></footer>
    </div>
  );
}
