import { useEffect } from 'react';
import { WhatsAppIcon, usesPool, reportUrl, type PublicCard, type PublicLanguage } from './PublicProfiles';
import { SupportLinks } from './SiteSupport';
import { languages } from '../lib/translations';
import { supportCopy } from '../lib/support-copy.mjs';
import { contactPath } from '../lib/profile-link';
import { useContactOptOut } from './VisitorTracker';

type ProfileView = PublicCard & { bio?: Record<string, string> };

type CityRef = { slug: string; name: string; country: string } | null;

export default function ProfilePage({ profile, city, lang, settings }: { profile: ProfileView; city: CityRef; lang: PublicLanguage; settings?: {backgroundColor:string;textColor:string;frameColor:string} }) {
  const language = lang;
  const copy = supportCopy[language];
  const optedOut = useContactOptOut();
  const pool = usesPool(profile);
  const dir = languages.find(l => l.id === language)?.dir ?? 'ltr';
  const isWhatsApp = profile.contactKind === 'whatsapp';
  const title = profile.title || copy.oneProfile;
  const labels = ({ en: { free: 'Free video chat', about: 'About this profile', note: 'Free to use · Supported by advertising', home: 'Home', all: 'All profiles' }, tr: { free: 'Ücretsiz görüntülü sohbet', about: 'Profil hakkında', note: 'Ücretsiz kullanım · Reklamlarla desteklenir', home: 'Ana sayfa', all: 'Tüm profiller' }, ur: { free: 'مفت ویڈیو چیٹ', about: 'پروفائل کے بارے میں', note: 'مفت استعمال · اشتہارات کے تعاون سے', home: 'ہوم', all: 'تمام پروفائلز' }, bn: { free: 'বিনামূল্যে ভিডিও চ্যাট', about: 'প্রোফাইল সম্পর্কে', note: 'বিনামূল্যে ব্যবহার · বিজ্ঞাপনের সহায়তায়', home: 'হোম', all: 'সব প্রোফাইল' } } as Record<string, {free:string;about:string;note:string;home:string;all:string}>)[language] || {free:'Free video chat',about:'About this profile',note:'Free to use · Supported by advertising',home:'Home',all:'All profiles'};
  const cta = isWhatsApp ? copy.whatsapp : copy.open;


  useEffect(() => { document.documentElement.lang = language; document.documentElement.dir = dir; }, [language, dir]);

  const bio = profile.bio?.[language] || profile.bio?.en || '';
  if (profile.visible === false) return null;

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
            ? <img src={profile.photo} alt={pool ? '' : title} fetchpriority="high" />
            : <img src="/model-offline-placeholder.webp" alt="" />}
        </div>
        <div className="pf-body">
          <span className="pf-label">{labels.free}</span>
          <div className="pf-id">
            <h1>{title}</h1>
            <p id="profile-disclosure">{pool && <>{copy.poolPhoto} · </>}{copy.alias}</p>
            <p className="pf-meta">
              {city && <a className="pf-city" href={`/${language}/bolge/${city.slug}/`}>{city.name}</a>}
            </p>
          </div>
          {bio && <section className="pf-about"><h2>{labels.about}</h2><p className="pf-desc">{bio}</p></section>}
          {profile.hasContact && (isWhatsApp || profile.contactKind === 'web') && (
            <a className={`pf-cta${isWhatsApp ? '' : ' pf-cta-link'}`} href={contactPath(profile._id, optedOut)} aria-describedby="profile-disclosure" target="_blank" rel="noopener noreferrer">
              {isWhatsApp && <WhatsAppIcon />}
              <span>{cta}</span>
            </a>
          )}
          <p className="pf-note">{labels.note}</p>
          <a href={reportUrl(language, profile)}>{copy.report}</a>
        </div>
      </article>

      <p className="profile-back"><a href="/">← {labels.all}</a></p>

      <footer className="site-footer"><span>Free Video Chat Live</span><SupportLinks language={language} /></footer>
    </div>
  );
}
