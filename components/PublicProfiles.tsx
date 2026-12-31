import { useEffect, useRef } from 'react';
import { imgAttrs } from '../wix/media';
import { contactPath, profileDestination } from '../lib/profile-link';
import { useContactOptOut } from './VisitorTracker';
import { supportCopy, supportPath } from '../lib/support-copy.mjs';
import { siteUi } from '../lib/translations';

import type { IndiaView } from './IndiaLanguage';
export type PublicLanguage = keyof typeof supportCopy;
export type PublicCard = {
  _id: string; title: string; photo: string; manual?: boolean; visible?: boolean;
  contactKind: 'whatsapp' | 'web' | null; hasContact: boolean; actionType?: 'click' | 'whatsapp';
  reportToken?: string;
};
const indicatorNote: Record<string, string> = {
  tr: '“Çevrimiçi” etiketi ve yanındaki sayı örnektir. Gerçek bağlantı durumunu veya mesaj sayısını göstermez.',
  en: 'The “Online” label and number are examples. They do not show actual online status or message counts.',
  ur: 'آن لائن کا نشان اور اس کے ساتھ دیا گیا نمبر صرف مثال ہیں۔ یہ اصل آن لائن حالت یا پیغامات کی تعداد نہیں دکھاتے۔'
};

export const usesPool = (card: { photo: string }) => card.photo?.startsWith('/images/pool/');

export function reportUrl(language: string, profile: Pick<PublicCard, '_id' | 'reportToken'>) {
  const params = new URLSearchParams({ profile: profile._id });
  if (profile.reportToken) params.set('reportToken', profile.reportToken);
  return `${supportPath(language)}?${params}#contact`;
}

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

export function hasWebLink(profile: PublicCard) {
  return !!profile.manual && profile.hasContact && profile.contactKind === 'web';
}

const CHAT_COUNT_INTERVAL_MS = 5 * 60 * 1000;
const MIN_CHAT_COUNT = 9;
const MAX_CHAT_COUNT = 66;

function assignChatCount(counter: HTMLElement) {
  const value = MIN_CHAT_COUNT + Math.floor(Math.random() * (MAX_CHAT_COUNT - MIN_CHAT_COUNT + 1));
  counter.textContent = String(value);
}

export default function PublicProfiles({ cards: allCards, language, eager = false, showReport = true, showHeading = true, whatsappOnly = false, india }: {
  india?: IndiaView;
  cards: PublicCard[]; language: PublicLanguage; eager?: boolean; showReport?: boolean; showHeading?: boolean; whatsappOnly?: boolean;
}) {
  const copy = india?.support || supportCopy[language];
  const cards = allCards.filter(card => card.visible !== false);
  const grid = useRef<HTMLDivElement>(null);
  const optedOut = useContactOptOut();
  useEffect(() => {
    if (whatsappOnly && !india) {
      grid.current?.querySelectorAll<HTMLElement>('[data-demo-count]:empty').forEach(assignChatCount);
    }
  }, [allCards, whatsappOnly, india]);

  useEffect(() => {
    if (!whatsappOnly || india) return;
    let nextUpdate = Date.now() + CHAT_COUNT_INTERVAL_MS;
    let timer: number | undefined;

    function schedule() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const now = Date.now();
      if (now >= nextUpdate) {
        grid.current?.querySelectorAll<HTMLElement>('[data-demo-count]').forEach(assignChatCount);
        nextUpdate = now + CHAT_COUNT_INTERVAL_MS;
      }
      timer = window.setTimeout(schedule, nextUpdate - now);
    }

    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [whatsappOnly,india]);



  useEffect(() => {
    if (!whatsappOnly || !grid.current || !('IntersectionObserver' in window)) return;
    const badges = Array.from(grid.current.querySelectorAll<HTMLElement>('.chat-profile-badge:not(.is-off)'));
    const visible = new Set<Element>();
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cursor = 0;
    let timer = 0;
    let current: HTMLElement | undefined;

    function advance() {
      timer = 0;
      current?.classList.remove('is-glowing');
      if (document.hidden || motion.matches || !visible.size) return;
      while (!visible.has(badges[cursor])) cursor = (cursor + 1) % badges.length;
      current = badges[cursor];
      current.classList.add('is-glowing');
      cursor = (cursor + 1) % badges.length;
      timer = window.setTimeout(advance, Math.max(1450, 5000 / visible.size));
    }
    function refresh() {
      if (document.hidden || motion.matches || !visible.size) {
        window.clearTimeout(timer);
        timer = 0;
        current?.classList.remove('is-glowing');
      } else if (!timer) {
        advance();
      }
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.5) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      refresh();
    }, { threshold: 0.5 });
    const container = grid.current;
    const finish = (event: AnimationEvent) => {
      if (event.animationName === 'whatsapp-glow' && event.target instanceof HTMLElement) {
        event.target.classList.remove('is-glowing');
      }
    };
    badges.forEach(badge => observer.observe(badge));
    container.addEventListener('animationend', finish);
    document.addEventListener('visibilitychange', refresh);
    motion.addEventListener('change', refresh);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      current?.classList.remove('is-glowing');
      container.removeEventListener('animationend', finish);
      document.removeEventListener('visibilitychange', refresh);
      motion.removeEventListener('change', refresh);
    };
  }, [allCards, whatsappOnly]);
  const legend = indicatorNote[language] || indicatorNote.en;
  return <section className="chat-profiles" aria-label={copy.profiles}>
    {showHeading && <h2>{copy.profiles}</h2>}
    {cards.length === 0 && <p className="chat-profile-empty">{india?.ui.empty || siteUi[language].empty}</p>}
    <div className="chat-profile-grid" ref={grid}>
      {cards.map((profile, index) => {
        const whatsapp = profile.contactKind === 'whatsapp';
        const allowed = profile.hasContact && (whatsapp || (profile.contactKind === 'web' && (!whatsappOnly || profile.manual)));
        const href = allowed ? contactPath(profile._id, optedOut) : null;
        const action = whatsapp ? copy.whatsapp : copy.open;
        const report = reportUrl(india?.lang || language, profile);
        const pool = usesPool(profile);
        return <article className="chat-profile-card" key={profile._id}>
          <div className="chat-profile-media">
            {profile.photo ? <img className="chat-profile-photo"
            {...imgAttrs(profile.photo, '(max-width: 520px) 46vw, 320px', 3 / 4)}
            loading={eager && index < 3 ? 'eager' : 'lazy'}
            fetchpriority={eager && index === 0 ? 'high' : undefined}
            alt={pool ? '' : profile.title} /> : <div className="chat-profile-photo chat-profile-placeholder">{copy.noPhoto}</div>}
            {whatsappOnly && !india && profile.photo && href && <div className="chat-card-stats" dir="ltr" role="img" aria-label={legend} title={legend}>
              <span className="chat-profile-online">{language === 'tr' ? 'Çevrimiçi' : 'Online'}</span>
              <span className="chat-card-demo" dir={language === 'ur' ? 'rtl' : 'ltr'}>
                <span className="chat-demo-value">
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M3 2.5h10a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H7l-4 3v-3A1.5 1.5 0 0 1 1.5 10V4A1.5 1.5 0 0 1 3 2.5Z"/>
                  </svg>
                  <span className="chat-demo-description">{legend}</span>
                  <span data-demo-count="" translate="no" />
                </span>
              </span>
            </div>}
            {href && <a className="chat-profile-cover" href={href} target="_blank" rel="noopener noreferrer"
              aria-label={`${profile.title} — ${action}`} />}
            <span className={`chat-profile-badge${href ? '' : ' is-off'}`}>{href && whatsapp && <WhatsAppIcon />}<span>{href ? (whatsapp ? 'WhatsApp' : action) : copy.noContact}</span></span>
          </div>
          <div className="chat-profile-details">
            <h3 dir="auto">{profile.title}</h3>
            {showReport && <a className={whatsappOnly ? 'chat-report-flag' : 'chat-profile-report'} href={report}
              title={copy.report} aria-label={`${profile.title} — ${copy.report}`}>
              {whatsappOnly ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 21V4c5-5 9 5 15 0v11c-6 5-10-5-15 0"/>
              </svg> : copy.report}
            </a>}
          </div>
        </article>;
      })}
    </div>
  </section>;
}
