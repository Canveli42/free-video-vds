import { uploadPhoto } from '../lib/photo-upload.mjs';
import TrafficSources from './TrafficSources';
import { useEffect, useState } from 'react';
import type { GalleryData, Profile } from './Gallery';
import { profileDestination } from '../lib/profile-link';
function contactLabel(value: string): string {
  const raw = value.trim();
  if (!raw) return 'Bağlantı eklenmedi';
  try {
    const url = new URL(profileDestination(raw));
    const phone = url.hostname === 'wa.me' ? url.pathname.slice(1) :
      ['api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname) && url.pathname === '/send' ? url.searchParams.get('phone') : null;
    if (phone && /^\+?\d{10,15}$/.test(phone)) return `+${phone.replace(/^\+/, '')}`;
  } catch { /* Show the saved value even if it is a legacy address. */ }
  return raw;
}
async function manage(body: Record<string, unknown>) {
  const r = await fetch('/api/casper/manage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json();
  if (r.status === 401) { window.location.replace('/casper'); throw new Error('Tekrar giriş yapın.'); }
  if (!r.ok) throw new Error(data.error || 'İşlem tamamlanamadı.');
  return data;
}
type VisitorMetrics = { last30Minutes: number; yesterday: number; today: number; activeNow: number; asOf: string; lastRecordedAt?: string | null };
type ProfileClickStats = { today: Record<string, number>; yesterday: Record<string, number>; viewsToday: Record<string, number>; viewsYesterday: Record<string, number>; asOf: string };
function Editor({ profile, defaultActionType, removed, saved, notice }: { profile: Profile; defaultActionType: 'click' | 'whatsapp'; removed: (id: string) => void; saved: (profile: Profile) => void; notice: (message: string) => void }) {
  const [uploadStatus, setUploadStatus] = useState('');
  const [draft, setDraft] = useState(profile), [busy, setBusy] = useState(false), [error, setError] = useState(''), [dirty, setDirty] = useState(false);
  let destinationPreview = '';
  try { destinationPreview = profileDestination(draft.link); } catch { /* the field shows its validation hint on save */ }
  const change = (part: Partial<Profile>) => { setDraft(old => ({ ...old, ...part })); setDirty(true); };
  return <article className="editor"><div className="editor-preview">{draft.photo ? <img src={draft.photo} alt={draft.title || 'Profil önizlemesi'}/> : <span>Fotoğraf seçilmedi</span>}</div><form className="editor-fields" onSubmit={async e => {
    e.preventDefault(); setBusy(true); setError('');
    try { await manage({ action: 'save', id: draft._id, title: draft.title, photo: draft.photo, link: draft.link, order: draft.order, visible: draft.visible, actionType: draft.actionType ?? defaultActionType }); saved({ ...draft, link: profileDestination(draft.link), actionType: draft.actionType ?? defaultActionType }); setDirty(false); notice('Profil kaydedildi.'); }
    catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }}>
    <label className="field">Kartta görünecek seçenek<select value={draft.actionType ?? defaultActionType} onChange={e => change({ actionType: e.target.value as 'click' | 'whatsapp' })}><option value="whatsapp">WhatsApp simgesi</option><option value="click">Click yazısı</option></select></label>
    <label className="field">Fotoğraf yükle<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={async e => {
      const file = e.target.files?.[0]; if (!file) return; setError('');
      setBusy(true);
      try {
        const data = await uploadPhoto(file, setUploadStatus);
        change({ photo: data.url }); notice('Fotoğraf kartlara uygun WebP biçimine otomatik optimize edilip yüklendi. Yayına almak için Kartı kaydet düğmesine bas.');
      } catch (err) { setError((err as Error).message); } finally { setBusy(false); setUploadStatus(''); e.target.value = ''; }
    }}/></label>
    {uploadStatus && <p className="hint" role="status" aria-live="polite">{uploadStatus}</p>}
    {draft.photo && <button className="text-button hint" type="button" disabled={busy} onClick={() => change({ photo: '' })}>Fotoğrafı karttan kaldır</button>}
    <label className="field">Profil adı<input value={draft.title} maxLength={150} onChange={e => change({ title: e.target.value })}/></label>
    <label className="field">Telefon numarası veya web adresi<input type="text" inputMode="text" value={draft.link} placeholder="0532 123 45 67 veya ornek.com" maxLength={2048} onChange={e => change({ link: e.target.value })}/></label>
    <p className="hint">Yalnızca numara yazarsan WhatsApp bağlantısı oluşturulur ve başına Türkiye kodu +90 eklenir. Başka ülke için +ülke koduyla yaz. Web adresini doğrudan girebilirsin; https:// gerekmez.</p>
    {!!destinationPreview && <p className="hint">Oluşacak yönlendirme: {destinationPreview}</p>}
    <label className="field">Başlangıç sırası<input type="number" min="0" max="1000000000000000" value={draft.order} onChange={e => change({ order: Number(e.target.value) })}/></label>
    <label className="checkbox"><input type="checkbox" checked={draft.visible} onChange={e => change({ visible: e.target.checked })}/>Ana sayfada göster</label>
    {error && <p className="error hint" role="alert">{error}</p>}
    <div className="editor-footer"><button className="button primary" disabled={busy}>{busy ? 'İşleniyor…' : dirty ? 'Kartı kaydet *' : 'Kartı kaydet'}</button><button className="button danger" type="button" disabled={busy} onClick={async () => {
      if (!window.confirm('Bu profil kartı silinsin mi?')) return; setBusy(true); setError('');
      try { await manage({ action: 'delete', id: draft._id }); removed(draft._id); notice('Profil silindi.'); } catch (err) { setError((err as Error).message); setBusy(false); }
    }}>Sil</button></div>
  </form></article>;
}
export default function Admin({ initial }: { initial: GalleryData }) {
  const [uploadStatus, setUploadStatus] = useState('');
  const [profiles, setProfiles] = useState(initial.profiles);
  const [activeProfileId, setActiveProfileId] = useState(initial.profiles[0]?._id ?? '');
  const [title, setTitle] = useState(initial.settings.title);
  const [subtitle, setSubtitle] = useState(initial.settings.subtitle);
  const [pageTitle, setPageTitle] = useState(initial.settings.pageTitle);
  const [backgroundColor, setBackgroundColor] = useState(initial.settings.backgroundColor);
  const [textColor, setTextColor] = useState(initial.settings.textColor);
  const [frameColor, setFrameColor] = useState(initial.settings.frameColor);
  const [useClick, setUseClick] = useState(initial.settings.useClick);
  const [adImage, setAdImage] = useState(initial.settings.adImage);
  const [adImageRatio, setAdImageRatio] = useState(initial.settings.adImageRatio);
  const [adLink, setAdLink] = useState(initial.settings.adLink);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [metricsError, setMetricsError] = useState('');
  const [metrics, setMetrics] = useState<VisitorMetrics | null>(null);
  const [clickStats, setClickStats] = useState<ProfileClickStats | null>(null);
  const activeProfile = profiles.find(profile => profile._id === activeProfileId);

  useEffect(() => {
    let mounted = true, loading = false;
    const refreshMetrics = async () => {
      if (loading || document.visibilityState !== 'visible') return;
      loading = true;
      try {
        const next = await manage({ action: 'metrics' });
        if (mounted) { setMetrics(next as VisitorMetrics); setMetricsError(''); }
      } catch { if (mounted) setMetricsError('Sayaçlar güncellenemedi. Gösterilen değerler son başarılı ölçümdür; yeniden deneniyor.'); }
      finally { loading = false; }
    };
    void refreshMetrics();
    const timer = window.setInterval(refreshMetrics, 30_000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, []);

  useEffect(() => {
    let mounted = true, loading = false;
    const refreshClicks = async () => {
      if (loading || document.visibilityState !== 'visible') return;
      loading = true;
      try {
        const next = await manage({ action: 'clickStats' });
        if (mounted) setClickStats(next as ProfileClickStats);
      } catch { /* Keep the latest profile click totals visible if a refresh fails. */ }
      finally { loading = false; }
    };
    void refreshClicks();
    const timer = window.setInterval(refreshClicks, 30_000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, []);

  const removeProfile = (id: string) => {
    const remaining = profiles.filter(profile => profile._id !== id);
    setProfiles(remaining);
    if (activeProfileId === id) setActiveProfileId(remaining[0]?._id ?? '');
  };

  return <>
    {notice && <div className="notice" role="status">{notice}</div>}
    <main className="admin-shell">
      <header className="admin-top">
        <div><span className="eyebrow">CAS Ajansı / Casper</span><h1>Yönetim paneli</h1></div>
        <div className="admin-actions">
          <a className="button" href="/" target="_blank" rel="noreferrer">Siteyi gör</a>
          <button className="text-button" onClick={async () => { await fetch('/api/casper/logout', { method: 'POST' }); window.location.replace('/casper'); }}>Çıkış yap</button>
        </div>
      </header>

      <section className="visitor-metrics" aria-label="Ziyaretçi sayaçları">
        <div className="visitor-metric"><span>Son 30 dk</span><strong>{metrics?.last30Minutes ?? '—'}</strong></div>
        <div className="visitor-metric"><span>Dün</span><strong>{metrics?.yesterday ?? '—'}</strong></div>
        <div className="visitor-metric"><span>Bugün</span><strong>{metrics?.today ?? '—'}</strong></div>
        <div className="visitor-metric visitor-metric-live"><span><i aria-hidden="true"/>Aktif</span><strong>{metrics?.activeNow ?? '—'}</strong></div>
      </section>
      {metricsError && <p className="status error" role="status">{metricsError}</p>}
      {metrics && <p className="visitor-metrics-note">Son sorgu: {new Date(metrics.asOf).toLocaleTimeString('tr-TR', { timeZone: 'Europe/Istanbul' })} · Son ziyaret kaydı: {metrics.lastRecordedAt ? new Date(metrics.lastRecordedAt).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' }) : 'Henüz yok'}</p>}
      <p className="visitor-metrics-note">Panelin anonim ziyaretçi sayımı · Aktif: son 5 dk içinde siteyi açık tutan ziyaretçi tahmini · Gün başlangıcı Türkiye saatine göredir.</p>

      <section className="profile-manager" aria-labelledby="profiles-title">
        <div className="row-heading">
          <h2 id="profiles-title">Profil kartları ({profiles.length})</h2>
          <button className="button primary" disabled={busy} onClick={async () => {
            setBusy(true); setError('');
            try {
              const actionType = useClick ? 'click' : 'whatsapp';
              const data = await manage({ action: 'add', actionType });
              const next = { _id: data.id, title: 'Yeni profil', photo: '', link: '', order: Date.now(), visible: true, actionType };
              setProfiles(old => [...old, next]);
              setActiveProfileId(next._id);
              setNotice('Yeni profil eklendi. Fotoğrafını ve bağlantısını seçip kaydet.');
            } catch (err) { setError((err as Error).message); }
            finally { setBusy(false); }
          }}>Yeni profil ekle</button>
        </div>
        <p className="hint">Bir modeli seçerek bilgilerini açıp düzenle. WhatsApp için numara, başka bir siteye yönlendirmek için web adresi girebilirsin. Büyük fotoğraflar kalite korunarak otomatik küçültülür.</p>
        {error && <p className="error hint" role="alert">{error}</p>}
        <div className="profile-switcher" role="group" aria-label="Düzenlenecek profili seç">
          {profiles.map((profile, index) => <button
            key={profile._id}
            type="button"
            className={`profile-tab${profile._id === activeProfileId ? ' active' : ''}`}
            aria-pressed={profile._id === activeProfileId}
            onClick={() => { setActiveProfileId(profile._id); setError(''); }}
          ><span className="profile-tab-toprow"><span>Model {index + 1}</span><span className="profile-tab-click-stats" title="Bağlantı tıklamaları ve profil sayfası açılışları ayrı sayılır; benzersiz kişi sayısı değildir."><small>Link bugün: {clickStats ? clickStats.today[profile._id] ?? 0 : '—'}</small><small>Link dün: {clickStats ? clickStats.yesterday[profile._id] ?? 0 : '—'}</small><small className="profile-view-stat">Sayfa bugün: {clickStats ? clickStats.viewsToday?.[profile._id] ?? 0 : '—'}</small><small className="profile-view-stat">Sayfa dün: {clickStats ? clickStats.viewsYesterday?.[profile._id] ?? 0 : '—'}</small></span></span><small className="profile-tab-title">{profile.title || 'İsimsiz profil'}</small><small className={`profile-tab-contact${profile.link.trim() ? '' : ' is-empty'}`} dir="ltr" title={profile.link || 'Bağlantı eklenmedi'}>{contactLabel(profile.link)}</small></button>)}
        </div>
        {activeProfile
          ? <Editor key={activeProfile._id} profile={activeProfile} defaultActionType={useClick ? 'click' : 'whatsapp'} removed={removeProfile} saved={updated => setProfiles(old => old.map(item => item._id === updated._id ? updated : item))} notice={setNotice}/>
          : <p className="empty">Henüz profil yok. Başlamak için “Yeni profil ekle” düğmesine bas.</p>}
      </section>

      <details className="site-settings panel">
        <summary><span>Site ayarları</span><small>Başlık, renkler ve tarayıcı sekmesi adı</small></summary>
        <form className="site-settings-form" onSubmit={async e => {
          e.preventDefault(); setBusy(true); setError('');
          try {
            await manage({ action: 'settings', title, subtitle, pageTitle, backgroundColor, textColor, frameColor, useClick, adImage, adImageRatio, adLink });
            setNotice('Site ayarları kaydedildi.');
          } catch (err) { setError((err as Error).message); }
          finally { setBusy(false); }
        }}>
          <div className="settings-row">
            <label className="field">Ana başlık<input value={title} required maxLength={200} onChange={e => setTitle(e.target.value)}/></label>
            <label className="field">Alt başlık<input value={subtitle} required maxLength={200} onChange={e => setSubtitle(e.target.value)}/></label>
            <label className="field">Tarayıcı sekmesinde görünen sayfa adı<input value={pageTitle} required maxLength={200} onChange={e => setPageTitle(e.target.value)}/></label>
            <label className="field">Sayfa arka plan rengi<input type="color" value={backgroundColor} onChange={e => setBackgroundColor(e.target.value)}/></label>
            <label className="field">Sayfa yazı rengi<input type="color" value={textColor} onChange={e => setTextColor(e.target.value)}/></label>
            <label className="field">Kartlar arası çerçeve rengi<input type="color" value={frameColor} onChange={e => setFrameColor(e.target.value)}/></label>
            <label className="field">Yeni profillerde varsayılan seçenek<select value={useClick ? 'click' : 'whatsapp'} onChange={e => setUseClick(e.target.value === 'click')}><option value="whatsapp">WhatsApp simgesi</option><option value="click">Click yazısı</option></select></label>
            <label className="field">Reklam görseli yükle/değiştir<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={async e => {
              const file = e.target.files?.[0]; if (!file) return; setError(''); setBusy(true);
              try {
                const result = await uploadPhoto(file, setUploadStatus);
                setAdImage(result.url); setAdImageRatio(result.ratio); setNotice('Reklam görseli yüklendi ve oranı korunacak şekilde hazırlandı. Değişikliği uygulamak için site ayarlarını kaydet.');
              } catch (err) { setError((err as Error).message); } finally { setBusy(false); setUploadStatus(''); e.target.value = ''; }
            }}/></label>
            {uploadStatus && <p className="hint" role="status" aria-live="polite">{uploadStatus}</p>}
            {adImage && <div className="ad-settings-preview"><img src={adImage} alt="Reklam görseli önizlemesi"/><button className="text-button hint" type="button" disabled={busy} onClick={() => setAdImage('')}>Reklam görselini kaldır</button></div>}
            <label className="field">Reklam tıklama bağlantısı<input type="text" inputMode="url" value={adLink} placeholder="ornek.com" maxLength={2048} onChange={e => setAdLink(e.target.value)}/></label>
          </div>
          <p className="hint">Varsayılan yalnızca yeni profillerde kullanılır. Her profilin WhatsApp simgesini veya Click yazısını ayrı seçebilirsin. Reklam görseline bir bağlantı eklersen tıklanınca yeni sekmede açılır.</p>
          {error && <p className="error hint" role="alert">{error}</p>}
          <button className="button primary" disabled={busy}>{busy ? 'Kaydediliyor…' : 'Site ayarlarını kaydet'}</button>
        </form>
      </details>
      <TrafficSources/>
    </main>
  </>;
}

