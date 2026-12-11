import { uploadPhoto } from '../lib/photo-upload.mjs';
import TrafficSources from './TrafficSources';
import SystemHealth from './SystemHealth';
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
type HomeNames = Record<string, string>;
type ProfileClickStats = { today: Record<string, number>; yesterday: Record<string, number>; asOf: string };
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
export default function Admin({ initial }: { initial: GalleryData & { homeNames: HomeNames } }) {
  const [uploadStatus, setUploadStatus] = useState('');
  const [profiles, setProfiles] = useState(initial.profiles);
  const [homeNames, setHomeNames] = useState(initial.homeNames);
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
  const [clickError, setClickError] = useState(false);
  const [clickStats, setClickStats] = useState<ProfileClickStats | null>(null);
  const [locks, setLocks] = useState<Record<string, boolean>>({});
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [events, setEvents] = useState<{ id: number; kind: string; detail: string | null; created_at: number; name: string | null }[]>([]);
  const [reportOpen, setReportOpen] = useState(false);
  const [lastRun, setLastRun] = useState<string | null>(null);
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
        if (mounted) { setClickStats(next as ProfileClickStats); setHomeNames(next.homeNames); setClickError(false); }
      } catch { if (mounted) setClickError(true); }
      finally { loading = false; }
    };
    void refreshClicks();
    const timer = window.setInterval(refreshClicks, 30_000);
    document.addEventListener('visibilitychange', refreshClicks);
    return () => {
      mounted = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshClicks);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    manage({ action: 'sourceLocks' }).then((d: any) => { if (mounted) setLocks(d.locks || {}); }).catch(() => {});
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!reportOpen) return;
    let mounted = true;
    const load = () => manage({ action: 'events' }).then((d: any) => { if (mounted) { setEvents(d.events || []); setLastRun(d.last || null); } }).catch(() => {});
    load();
    const timer = window.setInterval(load, 60000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, [reportOpen]);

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

      <details className="source-report panel" onToggle={e => setReportOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary><span>Son 7 günün raporu</span><small>Yeni ilan, ilan kalktı, numara ve foto değişimi</small></summary>
        <div className="report-tools"><span className="hint">{lastRun ? 'Son sync: ' + new Date(Number(lastRun.split(':')[0])).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' · ' + (Number(lastRun.split(':')[1]) > 0 ? Number(lastRun.split(':')[1]) + ' ilan' : 'liste alınamadı') + ' · ' : 'Henüz çalışmadı · '}{events.length} kayıt · 7 günden eskiler otomatik silinir</span><button className="text-button hint" type="button" onClick={async () => { await manage({ action: 'clearEvents' }); setEvents([]); }}>Raporu temizle</button></div>
        {!events.length ? <p className="hint">Değişiklik olunca burada görünür. Sistem 30 dakikada bir kontrol ediyor.</p> : <ul className="report-list">{events.map(e => <li key={e.id} className={'report-item is-' + e.kind}><time dateTime={new Date(e.created_at).toISOString()}>{new Date(e.created_at).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</time><span className="report-kind">{({ new: 'Yeni ilan', back: 'İlan geri geldi', hidden: 'İlan kalktı', phone: 'Numara değişti', name: 'İsim değişti', swap: 'Fotoğraf değişti' } as Record<string, string>)[e.kind] || e.kind}</span><span className="report-name">{e.name || 'Bilinmeyen'}</span>{e.detail && <span className="report-detail" dir="ltr">{e.detail}</span>}</li>)}</ul>}
      </details>
      <section className="profile-manager" aria-labelledby="profiles-title">
        <div className="row-heading">
          <h2 id="profiles-title">Profil kartları ({profiles.length})</h2>

        </div>
        {clickError && <p className="status error" role="status">Tıklama sayıları güncellenemedi. Son alınan değerler gösteriliyor.</p>}
        <div className="profile-switcher" role="group" aria-label="Düzenlenecek profili seç">
          {profiles.map((profile, index) => ({ profile, index })).sort((a, b) => (locks[a.profile._id] ? 1 : 0) - (locks[b.profile._id] ? 1 : 0) || (clickStats?.today[a.profile._id] ?? 0) - (clickStats?.today[b.profile._id] ?? 0) || a.index - b.index).map(({ profile, index }) => <button
            key={profile._id}
            type="button"
            className={`profile-tab${profile._id === activeProfileId ? ' active' : ''}${locks[profile._id] ? ' is-off' : ' is-open'}`}
            aria-pressed={profile._id === activeProfileId}
            onClick={() => { setActiveProfileId(profile._id); setError(''); }}
          ><span className="profile-tab-toprow"><span>Model {index + 1}</span><span className="profile-tab-click-stats" title="Kart bağlantısına yapılan tıklama sayısı; benzersiz kişi sayısı değildir."><small>Bugün: {clickStats ? clickStats.today[profile._id] ?? 0 : '—'}</small><small>Dün: {clickStats ? clickStats.yesterday[profile._id] ?? 0 : '—'}</small></span></span><small className="profile-tab-title">{profile.title || 'İsimsiz profil'}</small>
            <small className="profile-tab-home-name">{homeNames[profile._id]
              ? <>Sitede görünen ad <bdi>{homeNames[profile._id]}</bdi></>
              : 'Ana sayfada görünmüyor'}</small>
            <small className={`profile-tab-contact${profile.link.trim() ? '' : ' is-empty'}`} dir="ltr" title={profile.link || 'Bağlantı eklenmedi'}>{contactLabel(profile.link)}</small>{profile._id.startsWith('src') && <span className={`profile-tab-lock${locks[profile._id] ? ' on' : ''}`} role="button" title={locks[profile._id] ? 'Sitede kapali, acmak icin bas' : 'Sitede acik, kapatmak icin bas'} onClick={async e => { e.stopPropagation(); e.preventDefault(); try { const d = await manage({ action: 'sourceToggle', profileId: profile._id }); setHomeNames(d.homeNames); setLocks(old => ({ ...old, [profile._id]: d.locked })); setProfiles(old => old.map(p => p._id === profile._id ? { ...p, visible: !d.locked } : p)); setNotice((profile.title || 'Profil') + (d.locked ? ' sitede kapatildi.' : ' yeniden acildi.')); } catch (err) { setError((err as Error).message); } }}>{locks[profile._id] ? 'Kapali' : 'Acik'}</span>}</button>)}
        </div>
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
            <label className="field">Panel şifresi · mevcut<input type="password" value={curPass} autoComplete="current-password" onChange={e => setCurPass(e.target.value)}/></label>
            <label className="field">Panel şifresi · yeni<input type="password" value={newPass} autoComplete="new-password" minLength={8} maxLength={128} onChange={e => setNewPass(e.target.value)}/></label>
            <div className="field"><button className="button" type="button" disabled={busy || newPass.length < 8 || !curPass} onClick={async () => { setBusy(true); setError(''); try { await manage({ action: 'password', current: curPass, next: newPass }); setCurPass(''); setNewPass(''); setNotice('Panel şifresi değişti, diğer oturumlar kapatıldı.'); } catch (err) { setError((err as Error).message); } finally { setBusy(false); } }}>Şifreyi değiştir</button></div>
          </div>
          <p className="hint">Varsayılan yalnızca yeni profillerde kullanılır. Her profilin WhatsApp simgesini veya Click yazısını ayrı seçebilirsin. Reklam görseline bir bağlantı eklersen tıklanınca yeni sekmede açılır.</p>
          {error && <p className="error hint" role="alert">{error}</p>}
          <button className="button primary" disabled={busy}>{busy ? 'Kaydediliyor…' : 'Site ayarlarını kaydet'}</button>
        </form>
      </details>
      <TrafficSources/>
      <SystemHealth/>
    </main>
  </>;
}

