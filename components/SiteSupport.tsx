import { useState, type FormEvent } from 'react';
import { homePath } from '../lib/public-language.mjs';
import { reportReasons, supportCopy, supportPath } from '../lib/support-copy.mjs';
import type { IndiaView } from './IndiaLanguage';
import type { PublicLanguage } from './PublicProfiles';

export function SupportLinks({ language, india }: { language: PublicLanguage; india?: IndiaView }) {
  const copy = india?.support || supportCopy[language];
  const path = supportPath(india?.lang || language);
  return <nav className="site-support-links" aria-label={copy.help}>
    <a href={path + '#rules'}>{copy.rules}</a>
    <a href={path + '#privacy'}>{copy.privacy}</a>
    <a href={path + '#contact'}>{copy.contact}</a>
  </nav>;
}

export default function SiteSupport({ language, reportedProfile, india }: {
  india?: IndiaView;
  language: PublicLanguage; reportedProfile?: { id: string; name: string };
}) {
  const copy = india?.support || supportCopy[language];
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed' | 'limited'>('idle');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'sending') return;
    const data = new FormData(event.currentTarget);
    setState('sending');
    try {
      const response = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: reportedProfile?.id,
          reason: data.get('reason') ?? 'contact',
          message: data.get('message'),
        }),
      });
      setState(response.ok ? 'sent' : response.status === 429 ? 'limited' : 'failed');
    } catch {
      setState('failed');
    }
  }

  return <div className="site-page support-page" lang={language} dir={language === 'ur' ? 'rtl' : 'ltr'}>
    <header className="site-header">
      <div className="site-toolbar">
        <a className="site-brand" href={india ? '/' : homePath(language)} dir="ltr">
          <img src="/favicon.svg?v=1" width="36" height="36" alt="" /> Free Video Chat Live
        </a>
      </div>
    </header>
    <main className="support-content">
      <h1>{copy.help}</h1>
      <SupportLinks language={language} india={india} />
      <section id="rules"><h2>{copy.rules}</h2><p>{copy.conduct}</p></section>
      <section id="privacy"><h2>{copy.privacy}</h2><p>{copy.data}</p><p>{copy.adPrivacy}</p></section>
      <section id="contact">
        <h2>{reportedProfile ? copy.report : copy.contact}</h2>
        {reportedProfile && <p>{copy.aboutReport} <strong dir="auto">{reportedProfile.name}</strong></p>}
        {state === 'sent' ? <p role="status">{copy.sent}</p> :
          <form method="post" action="/api/support" className="support-form" onSubmit={submit}>
            {reportedProfile && <label>{copy.reason}<select name="reason" defaultValue="" required>
              <option value="" disabled>{copy.reason}</option>
              {reportReasons.map(reason => <option key={reason} value={reason}>{copy.reasons[reason as keyof typeof copy.reasons]}</option>)}
            </select></label>}
            <label>{reportedProfile ? copy.optional : copy.message}
              <textarea name="message" dir="auto" required={!reportedProfile} maxLength={1000} rows={4} aria-describedby="support-guidance" />
            </label>
            <small id="support-guidance">{copy.guidance}</small>
            <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? copy.sending : copy.send}</button>
            {(state === 'failed' || state === 'limited') && <p role="alert">{copy[state]}</p>}
          </form>}
      </section>
    </main>
  </div>;
}
