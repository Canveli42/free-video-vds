import { useEffect, useState } from 'react';
import { WhatsAppIcon } from './PublicProfiles';
import { SupportLinks } from './SiteSupport';
import { languages, type LanguageId } from '../lib/translations';

type ProfileView = {
  _id: string; title?: string; name?: string; label?: string; age?: number; photo: string; link: string;
  actionType?: 'click' | 'whatsapp'; bio: Record<string, string>;
};

type CityRef = { slug: string; name: string; country: string } | null;

function track(profileId: string) {
  const payload = JSON.stringify({ profileId });
  try { if (navigator.sendBeacon('/api/profile-click', new Blob([payload], { type: 'application/json' }))) return; } catch { /* yedek istek */ }
  void fetch('/api/profile-click', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
}

export default function ProfilePage({ profile, city, lang, settings }: { profile: ProfileView; city: CityRef; lang: LanguageId; settings?: {backgroundColor:string;textColor:string;frameColor:string} }) {
  const language: LanguageId = 'ur';
  const dir = languages.find(l => l.id === language)?.dir ?? 'ltr';
  const isWhatsApp = profile.actionType !== 'click';
  const title = profile.title || profile.label || 'پروفائل';
  const labels = ({ en: { free: 'Free video chat', about: 'About this profile', note: 'Free to use · Supported by advertising', home: 'Home', all: 'All profiles' }, tr: { free: 'Ücretsiz görüntülü sohbet', about: 'Profil hakkında', note: 'Ücretsiz kullanım · Reklamlarla desteklenir', home: 'Ana sayfa', all: 'Tüm profiller' }, ur: { free: 'مفت ویڈیو چیٹ', about: 'پروفائل کے بارے میں', note: 'مفت استعمال · اشتہارات کے تعاون سے', home: 'ہوم', all: 'تمام پروفائلز' }, bn: { free: 'বিনামূল্যে ভিডিও চ্যাট', about: 'প্রোফাইল সম্পর্কে', note: 'বিনামূল্যে ব্যবহার · বিজ্ঞাপনের সহায়তায়', home: 'হোম', all: 'সব প্রোফাইল' } } as Record<string, {free:string;about:string;note:string;home:string;all:string}>)[language] || {free:'Free video chat',about:'About this profile',note:'Free to use · Supported by advertising',home:'Home',all:'All profiles'};
  const cta = isWhatsApp
    ? ({ en: 'Start video chat', ur: 'ویڈیو چیٹ شروع کریں', tr: 'Görüntülü sohbet başlat', bn: 'ভিডিও চ্যাট শুরু করুন' } as Record<string, string>)[language] || 'Start video chat'
    : ({ en: 'Open profile', ur: 'پروفائل کھولیں', tr: 'Profili aç', bn: 'প্রোফাইল খুলুন' } as Record<string, string>)[language] || 'Open profile';


  useEffect(() => { document.documentElement.lang = language; document.documentElement.dir = dir; }, [language, dir]);

  const bio = profile.bio?.[language] || profile.bio?.en || '';

  return (
    <div className="site-page profile-page" lang={language} dir={dir} style={{backgroundColor:settings?.backgroundColor || "#fff", "--profile-accent":settings?.frameColor || "#d21025"} as React.CSSProperties}>
      <header className="site-header">
        <div className="site-toolbar">
          <a className="site-brand" href="/" aria-label="Free Video Chat Live — Home" dir="ltr">
            <img src="/favicon.svg?v=1" width="36" height="36" alt="" />
            <span className="site-brand-wordmark"><span>FREE VIDEO</span><span className="site-brand-tagline">CHAT <span className="site-brand-live">LIVE</span></span></span>
          </a>
        </div>
      </header>

      <nav className="crumbs" aria-label="breadcrumb">
        <a href="/">{labels.home}</a>
        {city && <> › <a href={`/${language}/bolge/${city.slug}/`}>{city.name}</a></>}
      </nav>

      <article className="pf-card">
        <div className="pf-hero">
          {profile.photo
            ? <img src={profile.photo} alt={title} fetchPriority="high" />
            : <img src="/model-offline-placeholder.webp" alt="" />}
        </div>
        <div className="pf-body">
          <span className="pf-label">{labels.free}</span>
          <div className="pf-id">
            <h1>{title}</h1>
            <p className="pf-meta">
              {city && <a className="pf-city" href={`/${language}/bolge/${city.slug}/`}>{city.name}</a>}
            </p>
          </div>
          {bio && <section className="pf-about"><h2>{labels.about}</h2><p className="pf-desc">{bio}</p></section>}
          {profile.link && (
            <a className={`pf-cta${isWhatsApp ? '' : ' pf-cta-link'}`} href={profile.link} target="_blank" rel="noopener noreferrer" onClick={() => track(profile._id)}>
              {isWhatsApp && <WhatsAppIcon />}
              <span>{cta}</span>
            </a>
          )}
          <p className="pf-note">{labels.note}</p>
        </div>
      </article>

      <p className="profile-back"><a href="/">← {labels.all}</a></p>

      <footer className="site-footer"><span>Free Video Chat Live</span><SupportLinks language={language} /></footer>
    </div>
  );
}
