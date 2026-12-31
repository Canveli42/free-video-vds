import { useEffect, useRef } from 'react';
import { imgAttrs } from '../wix/media';
import { profileDestination } from '../lib/profile-link';
import { supportCopy, supportPath } from '../lib/support-copy.mjs';
import { siteUi } from '../lib/translations';

import type { IndiaView } from './IndiaLanguage';
export type PublicLanguage = keyof typeof supportCopy;
export type PublicCard = { _id: string; title: string; photo: string; link: string; manual?: boolean };
const poolNote: Record<string,string> = {
  tr:'Fotoğraflar havuzdan seçilir ve yazıştığınız kişiye ait olmayabilir.',
  en:'Photos come from a shared collection and may not show the person you contact.',
  ur:'تصاویر ایک مشترکہ مجموعے سے لی جاتی ہیں اور ممکن ہے یہ اس شخص کی نہ ہوں جس سے آپ رابطہ کرتے ہیں۔',
  hi:'तस्वीरें एक साझा संग्रह से ली गई हैं। हो सकता है कि आप जिस व्यक्ति से बात करें, तस्वीर उसकी न हो।',
  bn:'ছবিগুলো একটি যৌথ সংগ্রহ থেকে নেওয়া। আপনি যাঁর সঙ্গে কথা বলছেন, ছবিটি তাঁর না-ও হতে পারে।',
  mr:'फोटो एका सामायिक संग्रहातून घेतले आहेत. तुम्ही ज्या व्यक्तीशी बोलता तिचा फोटो वेगळा असू शकतो.',
  gu:'ફોટા એક સહિયારા સંગ્રહમાંથી લેવાય છે. તમે જે વ્યક્તિનો સંપર્ક કરો છો તેનો આ ફોટો ન પણ હોય.',
  ta:'படங்கள் ஒரு பொதுத் தொகுப்பிலிருந்து எடுக்கப்பட்டவை. நீங்கள் தொடர்புகொள்பவரின் படம் வேறாக இருக்கலாம்.',
  te:'ఫొటోలు ఉమ్మడి సేకరణ నుంచి తీసుకున్నవి. మీరు సంప్రదించే వ్యక్తి ఫొటో ఇది కాకపోవచ్చు.',
  kn:'ಫೋಟೋಗಳನ್ನು ಹಂಚಿಕೆಯ ಸಂಗ್ರಹದಿಂದ ಆಯ್ಕೆ ಮಾಡಲಾಗಿದೆ. ನೀವು ಸಂಪರ್ಕಿಸುವ ವ್ಯಕ್ತಿಯ ಫೋಟೋ ಇದಾಗಿರದಿರಬಹುದು.',
  ml:'ചിത്രങ്ങൾ ഒരു പൊതു ശേഖരത്തിൽ നിന്നുള്ളവയാണ്. നിങ്ങൾ ബന്ധപ്പെടുന്ന വ്യക്തിയുടെ ചിത്രമായിരിക്കണമെന്നില്ല.',
  pa:'ਤਸਵੀਰਾਂ ਸਾਂਝੇ ਸੰਗ੍ਰਹਿ ਵਿੱਚੋਂ ਲਈਆਂ ਜਾਂਦੀਆਂ ਹਨ। ਹੋ ਸਕਦਾ ਹੈ ਤਸਵੀਰ ਉਸ ਵਿਅਕਤੀ ਦੀ ਨਾ ਹੋਵੇ ਜਿਸ ਨਾਲ ਤੁਸੀਂ ਗੱਲ ਕਰਦੇ ਹੋ।',
  or:'ଫଟୋଗୁଡ଼ିକ ଏକ ସାଧାରଣ ସଂଗ୍ରହରୁ ନିଆଯାଇଛି। ଆପଣ ଯାହାଙ୍କ ସହ କଥା ହୁଅନ୍ତି, ଏହା ତାଙ୍କ ଫଟୋ ହୋଇ ନ ପାରେ।',
  as:'ফটোবোৰ এটা উমৈহতীয়া সংগ্ৰহৰ পৰা লোৱা হয়। আপুনি যিজনৰ সৈতে কথা পাতে, ফটোখন তেওঁৰ নহ’বও পাৰে।'
};
const usesPool = (card: PublicCard) => card.photo?.startsWith('/images/pool/');
const indicatorNote: Record<string, string> = {
  tr: '“Çevrimiçi” etiketi ve yanındaki sayı örnektir. Gerçek bağlantı durumunu veya mesaj sayısını göstermez.',
  en: 'The “Online” label and number are examples. They do not show actual online status or message counts.',
  ur: 'آن لائن کا نشان اور اس کے ساتھ دیا گیا نمبر صرف مثال ہیں۔ یہ اصل آن لائن حالت یا پیغامات کی تعداد نہیں دکھاتے۔'
};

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

const whatsappHosts = new Set(['wa.me', 'www.wa.me', 'whatsapp.com', 'www.whatsapp.com', 'api.whatsapp.com', 'web.whatsapp.com']);

export function hasWebLink(profile: PublicCard) {
  const link = profile.manual && destination(profile.link);
  return !!link && !whatsappHosts.has(new URL(link).hostname);
}

const CHAT_COUNT_INTERVAL_MS = 5 * 60 * 1000;
const MIN_CHAT_COUNT = 9;
const MAX_CHAT_COUNT = 66;

function assignChatCount(counter: HTMLElement) {
  const value = MIN_CHAT_COUNT + Math.floor(Math.random() * (MAX_CHAT_COUNT - MIN_CHAT_COUNT + 1));
  counter.textContent = String(value);
}

export default function PublicProfiles({ cards, language, eager = false, showReport = true, showHeading = true, whatsappOnly = false, india }: {
  india?: IndiaView;
  cards: PublicCard[]; language: PublicLanguage; eager?: boolean; showReport?: boolean; showHeading?: boolean; whatsappOnly?: boolean;
}) {
  const copy = india?.support || supportCopy[language];
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (whatsappOnly && !india) {
      grid.current?.querySelectorAll<HTMLElement>('[data-demo-count]:empty').forEach(assignChatCount);
    }
  }, [cards, whatsappOnly]);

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
  }, [whatsappOnly]);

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
  }, [cards, whatsappOnly]);
  const poolText = cards.some(usesPool) ? poolNote[india?.lang || language] || poolNote.en : '';
  const demoText = whatsappOnly && !india && cards.some(p => p.photo && p.link)
    ? indicatorNote[language] || indicatorNote.en : '';
  return <section className="chat-profiles" aria-label={copy.profiles}>
    {showHeading && <h2>{copy.profiles}</h2>}
    {(poolText || demoText) && <p className={poolText ? 'chat-pool-note' : 'chat-indicator-note'} dir="auto">
      {[poolText, demoText].filter(Boolean).join(' ')}
    </p>}
    {cards.length === 0 && <p className="chat-profile-empty">{india?.ui.empty || siteUi[language].empty}</p>}
    <div className="chat-profile-grid" ref={grid}>
      {cards.map((profile, index) => {
        const restrictToWhatsApp = whatsappOnly && !profile.manual;
        const link = profile.photo || whatsappOnly || profile.manual ? destination(profile.link) : null;
        const whatsapp = link && whatsappHosts.has(new URL(link).hostname);
        const href = restrictToWhatsApp && !whatsapp ? null : link;
        const action = restrictToWhatsApp || whatsapp ? copy.whatsapp : copy.open;
        const report = `${supportPath(india?.lang || language)}?profile=${encodeURIComponent(profile._id)}#contact`;
        return <article className="chat-profile-card" key={profile._id}>
          <div className="chat-profile-media">
            {profile.photo ? <img className="chat-profile-photo"
            {...imgAttrs(profile.photo, '(max-width: 520px) 46vw, 320px', 3 / 4)}
            loading={eager && index < 3 ? 'eager' : 'lazy'}
            fetchPriority={eager && index === 0 ? 'high' : undefined}
            alt={usesPool(profile) ? '' : profile.title} /> : <div className="chat-profile-photo chat-profile-placeholder">{copy.noPhoto}</div>}
            {whatsappOnly && !india && profile.photo && href && <div className="chat-card-stats" dir="ltr">
              <span className="chat-profile-online">{language === 'tr' ? 'Çevrimiçi' : 'Online'}</span>
              <span className="chat-card-demo" dir={language === 'ur' ? 'rtl' : 'ltr'}>
                <span className="chat-demo-value">
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M3 2.5h10a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H7l-4 3v-3A1.5 1.5 0 0 1 1.5 10V4A1.5 1.5 0 0 1 3 2.5Z"/>
                  </svg>
                  <span className="chat-demo-description">{copy.chatIndicator}</span>
                  <span data-demo-count="" translate="no" />
                </span>
              </span>
            </div>}
            {href ? <a className="chat-profile-cover" href={`/api/profile-contact/${encodeURIComponent(profile._id)}`} target="_blank" rel="noopener noreferrer" aria-label={`${profile.title} — ${action}`}></a> : null}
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
