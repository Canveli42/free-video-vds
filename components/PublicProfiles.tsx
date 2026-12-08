import { imgAttrs } from '../wix/media';
import { profileDestination } from '../lib/profile-link';
import { supportCopy, supportPath } from '../lib/support-copy.mjs';
import { siteUi } from '../lib/translations';

export type PublicLanguage = keyof typeof supportCopy;
export type PublicCard = { _id: string; title: string; photo: string; link: string };

export function destination(value: string) {
  try {
    return profileDestination(value) || null;
  } catch {
    return null;
  }
}

export function WhatsAppIcon() {
  return <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 .8A15 15 0 0 0 3 23.3L.9 31l7.9-2.1A15.2 15.2 0 1 0 16 .8Zm0 27.5a12.5 12.5 0 0 1-6.4-1.8l-.5-.3-4.7 1.3 1.3-4.6-.3-.5A12.5 12.5 0 1 1 16 28.3Zm6.8-9.4c-.4-.2-2.3-1.1-2.6-1.3-.4-.1-.6-.2-.9.2l-1.2 1.4c-.2.3-.4.3-.8.1a10.2 10.2 0 0 1-5.1-4.5c-.4-.7.4-.7 1.2-2.3.1-.2 0-.5 0-.7l-1.2-2.7c-.3-.7-.6-.6-.9-.6h-.8c-.3 0-.7.1-1 .5a4.3 4.3 0 0 0-1.3 3.1c0 1.8 1.4 3.6 1.6 3.8.2.2 2.7 4.1 6.5 5.8.2.1 2.3.9 3.4.6.5-.1 2.1-.9 2.4-1.7.3-.9.3-1.6.2-1.8-.1-.2-.3-.3-.7-.5Z"/></svg>;
}

export function trackProfileClick(profileId: string) {
  const payload = JSON.stringify({ profileId });
  try {
    if (navigator.sendBeacon('/api/profile-click', new Blob([payload], { type: 'application/json' }))) return;
  } catch { /* Fall through to a keepalive request. */ }
  void fetch('/api/profile-click', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true,
  }).catch(() => {});
}

const whatsappHosts = new Set(['wa.me', 'www.wa.me', 'whatsapp.com', 'www.whatsapp.com', 'api.whatsapp.com', 'web.whatsapp.com']);

export function whatsappDestination(value: string) {
  const href = destination(value);
  return href && whatsappHosts.has(new URL(href).hostname) ? href : null;
}

export default function PublicProfiles({ cards, language, eager = false, featured = false }: {
  cards: PublicCard[]; language: PublicLanguage; eager?: boolean; featured?: boolean;
}) {
  const copy = supportCopy[language];
  return <section className="chat-profiles" aria-labelledby="chat-profiles-title">
    <h2 id="chat-profiles-title" className={featured ? 'chat-landing-label' : undefined}>{copy.profiles}</h2>
    {cards.length === 0 && <p className="chat-profile-empty">{siteUi[language].empty}</p>}
    <div className="chat-profile-grid">
      {cards.map((profile, index) => {
        const href = profile.photo ? destination(profile.link) : null;
        const whatsapp = href && whatsappHosts.has(new URL(href).hostname);
        const action = whatsapp ? copy.whatsapp : copy.open;
        const report = `${supportPath(language)}?profile=${encodeURIComponent(profile._id)}#contact`;
        return <article className="chat-profile-card" key={profile._id}>
          {profile.photo ? <img className="chat-profile-photo"
            {...imgAttrs(profile.photo, featured ? '(max-width: 480px) 90vw, 400px' : '(max-width: 520px) 33vw, 320px', 3 / 4)}
            loading={eager && index < 3 ? 'eager' : 'lazy'}
            fetchPriority={eager && index === 0 ? 'high' : undefined}
            alt="" /> : <div className="chat-profile-photo chat-profile-placeholder">{copy.noPhoto}</div>}
          <div className="chat-profile-details">
            <h3 dir="auto">{profile.title}</h3>
            {href ? <a className={`chat-profile-action${whatsapp ? ' is-whatsapp' : ''}`}
              href={href} target="_blank" rel="noopener noreferrer"
              aria-label={`${profile.title} — ${action}`} onClick={() => trackProfileClick(profile._id)}>
              {whatsapp && <WhatsAppIcon />}<span>{action}</span>
            </a> : <span className="chat-profile-action chat-profile-unavailable">{copy.noContact}</span>}
            <a className="chat-profile-report" href={report} aria-label={`${profile.title} — ${copy.report}`}>{copy.report}</a>
          </div>
        </article>;
      })}
    </div>
  </section>;
}
