import { useState } from 'react';
export default function Login({ unavailable, challenge }: { unavailable: boolean; challenge: { question: string; token: string } }) {
  const [error, setError] = useState(unavailable ? 'Panel şu anda yüklenemedi. Lütfen yeniden deneyin.' : ''), [busy, setBusy] = useState(false);
  return <main className="login-wrap"><form className="login" onSubmit={async e => {
    e.preventDefault(); setBusy(true); setError('');
    const data = new FormData(e.currentTarget);
    try {
      const r = await fetch('/api/casper/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: data.get('username'), password: data.get('password'), botAnswer: data.get('botAnswer'), botToken: challenge.token, website: data.get('website') }) });
      const result = await r.json(); if (!r.ok) throw new Error(result.error);
      window.location.replace('/casper');
    } catch (err) { setError((err as Error).message || 'Bağlantı kurulamadı.'); setBusy(false); }
  }}>
    <span className="eyebrow">CAS Ajansı</span><h1>Yönetici girişi</h1><p className="hint">Fotoğrafları, bağlantıları ve site başlığını yönet.</p>
    <label className="field">Kullanıcı adı<input name="username" autoComplete="username" required maxLength={64}/></label>
    <label className="field">Şifre<input name="password" type="password" autoComplete="current-password" required maxLength={128}/></label>
    <label className="field">Bot doğrulaması: {challenge.question}<input name="botAnswer" inputMode="numeric" pattern="[0-9]{1,2}" autoComplete="off" aria-label="İşlemin sonucunu yazın" required maxLength={2}/></label>
    <label aria-hidden="true" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>Web sitesi<input name="website" tabIndex={-1} autoComplete="off"/></label>
    {error && <p className="error hint" role="alert">{error}</p>}
    <button className="button primary" disabled={busy}>{busy ? 'Giriş yapılıyor…' : 'Giriş yap'}</button><a className="login-back" href="/">Siteye dön</a>
  </form></main>;
}
