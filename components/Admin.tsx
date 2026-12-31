import { uploadPhoto } from '../lib/photo-upload.mjs';
import TrafficSources from './TrafficSources';
import SystemHealth from './SystemHealth';
import ManualModels, { PublicationStatus, type ManualProfile } from './ManualModels';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GalleryData } from './Gallery';
import { profileDestination } from '../lib/profile-link';
import { targetKey } from '../lib/card-target.mjs';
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
async function manage(body: Record<string, unknown>, signal?: AbortSignal) {
  const r = await fetch('/api/casper/manage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
  if (r.status === 401) { window.location.replace('/casper'); throw new Error('Tekrar giriş yapın.'); }
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'İşlem tamamlanamadı.');
  return data;
}
type VisitorMetrics = { last30Minutes: number; yesterday: number; today: number; activeNow: number; asOf: string; lastRecordedAt?: string | null };
type HomeNames = Record<string, string>;
type ProfileClickStats = { today: Record<string, number>; yesterday: Record<string, number>; asOf: string };
type SyncInfo = { lastRun: number; lastSuccess: number; lastCount: number; failedRounds: number; reason?: string; code?: string | number };
function timeLabel(stamp: number) {
  return stamp > 0 && Number.isFinite(new Date(stamp).getTime())
    ? new Date(stamp).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
    : 'Kayıt yok';
}
function SourceSummary({ info, legacyRun, loading }: { info?: SyncInfo; legacyRun: string | null; loading: boolean }) {
  const [stamp, count] = (legacyRun || '').split(':').map(Number);
  if (!info && !stamp) return <p className="hint">{loading ? 'Kaynak bilgisi yükleniyor…' : 'Son kaynak kontrolü ve başarılı çekim bilgisi alınamadı.'}</p>;
  const last = Number(info?.lastRun || stamp);
  const success = Number(info?.lastSuccess || (!info && count > 0 ? stamp : 0));
  const total = Number(info?.lastCount ?? count);
  const failed = info ? info.failedRounds > 0 || !!info.reason || (!!info.code && Number(info.code) !== 200) : count === 0;
  return <>
    <p className="hint">
      Son başarılı çekim · <strong>{timeLabel(success)}</strong>{success > 0 && Number.isFinite(total) && total > 0 ? ' · ' + total + ' ilan' : ''}
      <br/>Son deneme · {timeLabel(last)} (Türkiye saati)
    </p>
    {failed && <div className="manual-error" role="status">
      {info?.failedRounds ? 'Art arda ' + info.failedRounds + ' denemede liste alınamadı. ' : info?.reason ? '' : 'Kaynak listesi alınamadı. '}
      {info?.reason}{info?.code && Number(info.code) !== 200 ? ' · HTTP ' + info.code : ''}
    </div>}
  </>;
}
export default function Admin({ initial }: { initial: GalleryData & { homeNames: HomeNames } }) {
  const [uploadStatus, setUploadStatus] = useState('');
  const [profiles, setProfiles] = useState(initial.profiles);
  const [homeNames, setHomeNames] = useState(initial.homeNames || {});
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
  const [manualProfiles, setManualProfiles] = useState<ManualProfile[] | null>(null);
  const [manualError, setManualError] = useState(false);
  const [locks, setLocks] = useState<Record<string, boolean>>({});
  const [excluded, setExcluded] = useState<Record<string, string>>();
  const [syncInfo, setSyncInfo] = useState<SyncInfo>();
  const [switching, setSwitching] = useState('');
  const switchingRef = useRef(false);
  const [switchError, setSwitchError] = useState('');
  const revision = useRef(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = useCallback(() => {
    // A poll started before a write must not restore a removed card or an old lock.
    revision.current++;
    setRefreshKey(revision.current);
    setExcluded(undefined);
  }, []);
  const targets = useMemo(() => {
    const map = new Map<string, { _id: string; title: string }[]>();
    const active = profiles.filter(p => p.visible !== false && !locks[p._id]);
    for (const p of [...active, ...(manualProfiles || [])]) {
      const key = targetKey(p.link);
      if (!key) continue;
      const group = map.get(key) || [];
      group.push(p);
      map.set(key, group);
    }
    return map;
  }, [profiles, manualProfiles, locks]);
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [events, setEvents] = useState<{ id: number; kind: string; detail: string | null; created_at: number; name: string | null }[]>([]);
  const [reportOpen, setReportOpen] = useState(false);
  const [lastRun, setLastRun] = useState<string | null>(null);
  const [reportError, setReportError] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [reportLoaded, setReportLoaded] = useState(false);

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
    let mounted = true, pending: AbortController | undefined;
    const current = () => mounted && revision.current === refreshKey;
    const refreshClicks = async () => {
      if (!current() || pending || document.visibilityState !== 'visible') return;
      const controller = pending = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 20_000);
      try {
        const next = await manage({ action: 'clickStats' }, controller.signal);
        if (!current()) return;
        // Older servers return these lists from separate endpoints.
        const [manual, sourceLocks] = await Promise.all([
          Array.isArray(next.manualProfiles) ? next.manualProfiles : manage({ action: 'manualList' }, controller.signal).then(d => d.profiles).catch(() => null),
          next.locks || manage({ action: 'sourceLocks' }, controller.signal).then(d => d.locks).catch(() => null)
        ]);
        if (!current()) return;
        setClickStats(next as ProfileClickStats);
        if (next.homeNames) setHomeNames(next.homeNames);
        if (Array.isArray(next.profiles)) setProfiles(next.profiles);
        if (Array.isArray(manual)) setManualProfiles(manual);
        if (sourceLocks) setLocks(sourceLocks);
        setExcluded(next.excluded);
        setSyncInfo(next.syncInfo);
        setClickError(!sourceLocks);
        setManualError(!Array.isArray(manual));
      } catch {
        if (current()) { setClickError(true); setManualError(true); }
      } finally {
        window.clearTimeout(timeout);
        pending = undefined;
      }
    };
    void refreshClicks();
    const timer = window.setInterval(refreshClicks, 30_000);
    document.addEventListener('visibilitychange', refreshClicks);
    return () => {
      mounted = false;
      pending?.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshClicks);
    };
  }, [refreshKey]);

  async function toggleSource(profileId: string, name: string, locked: boolean) {
    if (switchingRef.current) return;
    switchingRef.current = true;
    setSwitching(profileId);
    setSwitchError('');
    setNotice('');
    try {
      const next = await manage({ action: 'sourceToggle', profileId, expectedLocked: locked, locked: !locked });
      if (next.homeNames) setHomeNames(next.homeNames);
      setLocks(old => ({ ...old, [profileId]: next.locked }));
      setProfiles(old => old.map(p => p._id === profileId ? { ...p, visible: !next.locked } : p));
      setNotice((name || 'Profil') + (next.locked ? ' kapatıldı.' : ' için kilit kaldırıldı.'));
    } catch (err) {
      setSwitchError((err as Error).message || 'Kart durumu değiştirilemedi.');
    } finally {
      switchingRef.current = false;
      setSwitching('');
      refresh();
    }
  }

  useEffect(() => {
    if (!reportOpen || clearing) return;
    let mounted = true, loading = false;
    const load = async () => {
      if (loading) return;
      loading = true;
      try {
        const d = await manage({ action: 'events' });
        if (mounted) { setEvents(d.events || []); setLastRun(d.last || null); setReportError(false); setReportLoaded(true); }
      } catch { if (mounted) setReportError(true); }
      finally { loading = false; }
    };
    load();
    const timer = window.setInterval(load, 60000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, [reportOpen, clearing]);

  return <>
    {notice && <div className="notice" role="status">{notice}</div>}
    <main className="admin-shell">
      <header className="admin-top">
        <div><span className="eyebrow">CAS Ajansı / Casper</span><h1>Yönetim paneli</h1></div>
        <div className="admin-actions">
          <a className="button" href="#manuel-modeller">Manuel modeller</a>
          <a className="button" href="#trafik">Trafik</a>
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

      <section className="panel" aria-labelledby="source-title">
        <h2 id="source-title">Otomatik kaynak takibi</h2>
        <SourceSummary info={syncInfo} legacyRun={lastRun} loading={!clickStats && !clickError}/>
        {clickError && <p className="manual-error" role="alert">Kartlar ve kaynak durumu yenilenemedi. Görünen bilgiler eski olabilir. <button className="text-button" type="button" onClick={refresh}>Tekrar dene</button></p>}
        <details className="source-report" onToggle={e => setReportOpen(e.currentTarget.open)}>
          <summary><span>Son 7 günün raporu</span><small>Otomatik ilanlarda ekleme, kaldırma, ad, numara ve fotoğraf değişiklikleri</small></summary>
          {reportError && <p className="manual-error" role="alert">Rapor güncellenemedi. Liste yeniden kontrol edilecek.</p>}
          {reportLoaded ? <div className="report-tools">
            <span className="hint">{events.length} kayıt · 7 günden eskiler otomatik silinir</span>
            <button className="text-button hint" type="button" disabled={clearing || !events.length} onClick={async () => {
              setClearing(true);
              try { await manage({ action: 'clearEvents' }); setEvents([]); }
              catch { setReportError(true); }
              finally { setClearing(false); }
            }}>Raporu temizle</button>
          </div> : !reportError && <p className="hint">Rapor yükleniyor…</p>}
          {reportLoaded && !reportError && !events.length && <p className="hint">Bu dönemde kayıtlı değişiklik yok.</p>}
          {!!events.length && <ul className="report-list">{events.map(e => <li key={e.id} className={'report-item is-' + e.kind}>
            <time dateTime={new Date(e.created_at).toISOString()}>{timeLabel(e.created_at)}</time>
            <span className="report-kind">{({ new: 'Yeni ilan', back: 'İlan geri geldi', hidden: 'İlan kalktı', phone: 'Numara değişti', name: 'İsim değişti', swap: 'Fotoğraf değişti' } as Record<string, string>)[e.kind] || e.kind}</span>
            <span className="report-name">{e.name || 'Bilinmeyen'}</span>
            {e.detail && <span className="report-detail" dir="ltr">{e.detail}</span>}
          </li>)}</ul>}
        </details>
      </section>
      <ManualModels manage={manage} models={manualProfiles} setModels={setManualProfiles} clickStats={clickStats}
        homeNames={homeNames} refresh={refresh} loadError={manualError} targets={targets} excluded={excluded}/>
      <section className="profile-manager" aria-labelledby="profiles-title">
        <div className="row-heading">
          <h2 id="profiles-title">Otomatik profil kartları ({profiles.length})</h2>
        </div>
        <p className="hint">İlk satırda kaynak adı, hemen altında ana sayfada görünen ad yer alır. Açık ve kapalı bilgisi kartın kilidini gösterir. Aynı bağlantıya giden kartlardan yalnızca biri yayımlanır.</p>
        {switchError && <p className="manual-error" role="alert">{switchError}</p>}
        <div className="profile-switcher" role="group" aria-label="Otomatik profiller">
          {profiles.map((profile, index) => ({ profile, index })).sort((a, b) =>
            Number(!!locks[a.profile._id]) - Number(!!locks[b.profile._id]) ||
            (clickStats?.today[a.profile._id] ?? 0) - (clickStats?.today[b.profile._id] ?? 0) || a.index - b.index
          ).map(({ profile, index }) => {
            const id = profile._id, locked = locks[id] ?? (profile.visible === false);
            return <div key={id} className={`profile-tab${id === activeProfileId ? ' active' : ''}${locked || excluded?.[id] ? ' is-off' : ' is-open'}`}>
              <button type="button" style={{ display: 'grid', width: '100%', gap: 5, border: 0, padding: 0, background: 'transparent', color: 'inherit', textAlign: 'left', gridTemplateColumns: 'minmax(0,1fr)' }}
                aria-pressed={id === activeProfileId} onClick={() => setActiveProfileId(id)}>
                <span className="profile-tab-toprow"><span>Model {index + 1}</span>
                  <span className="profile-tab-click-stats" title="Kart bağlantısına yapılan tıklama sayısı">
                    <small>Bugün · {clickStats ? clickStats.today[id] ?? 0 : '—'}</small>
                    <small>Dün · {clickStats ? clickStats.yesterday[id] ?? 0 : '—'}</small>
                  </span>
                </span>
                <small className="profile-tab-title">{profile.title || 'İsimsiz profil'}</small>
                {homeNames[id] && <small className="profile-tab-home-name"><bdi>{homeNames[id]}</bdi></small>}
                <small className={`profile-tab-contact${profile.link.trim() ? '' : ' is-empty'}`} dir="ltr" title={profile.link || 'Bağlantı eklenmedi'}>{contactLabel(profile.link)}</small>
              </button>
              {!locked && <PublicationStatus id={id} link={profile.link} targets={targets} excluded={excluded}/>}
              {id.startsWith('src') && <button type="button" className={`profile-tab-lock${locked ? ' on' : ''}`}
                aria-label={profile.title + (locked ? ' kartını aç' : ' kartını kapat')}
                title={locked ? 'Kartın kilidini kaldır' : 'Kartı geçici olarak kapat'}
                disabled={!!switching || !clickStats || clickError}
                onClick={() => void toggleSource(id, profile.title, locked)}>
                {switching === id ? 'İşleniyor…' : locked ? 'Kapalı' : 'Açık'}
              </button>}
            </div>;
          })}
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
            <label className="field">Eski kart düzeninin varsayılan seçeneği<select value={useClick ? 'click' : 'whatsapp'} onChange={e => setUseClick(e.target.value === 'click')}><option value="whatsapp">WhatsApp simgesi</option><option value="click">Click yazısı</option></select><span className="hint">Ana sayfa, iletişim düğmesini kartın bağlantısına göre belirler.</span></label>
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
          <p className="hint">Reklam görseline bir bağlantı eklersen tıklanınca yeni sekmede açılır.</p>
          {error && <p className="error hint" role="alert">{error}</p>}
          <button className="button primary" disabled={busy}>{busy ? 'Kaydediliyor…' : 'Site ayarlarını kaydet'}</button>
        </form>
      </details>
      <TrafficSources/>
      <SystemHealth/>
    </main>
  </>;
}

