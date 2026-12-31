import { uploadPhoto } from '../lib/photo-upload.mjs';
import TrafficSources from './TrafficSources';
import SystemHealth from './SystemHealth';
import SupportInbox from './SupportInbox';
import ManualModels, { PublicationStatus, type ManualProfile } from './ManualModels';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { GalleryData } from './Gallery';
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
type SyncInfo = {
  lastRun: number; lastSuccess: number; lastCount: number; failedRounds: number; reason?: string; code?: string | number;
  lastComplete: number; nextAttempt: number; stale: boolean; feedMode: 'json' | 'html' | 'disabled';
};
type DetachedLock = { escortId: string; name: string; locked: true; lastSeen: number; suffix: string; version: string };
function timeLabel(stamp: number) {
  return stamp > 0 && Number.isFinite(new Date(stamp).getTime())
    ? new Date(stamp).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
    : 'Kayıt yok';
}
function SourceSummary({ info, loading }: { info?: SyncInfo; loading: boolean }) {
  const disabled = info?.feedMode === 'disabled';
  const failed = !!info && (info.failedRounds > 0 || !!info.reason || Number(info.code) >= 400);
  const status = !info ? (loading ? 'Yükleniyor…' : 'Bilgi alınamadı') : disabled ? 'Kapalı' :
    Number(info.code) === 403 ? 'Erişim reddedildi · 403' : failed ? 'Güncellenemedi' : info.stale ? 'Güncelleme gecikti' : 'Güncel';
  return <div className="fv-source-strip">
    <div className="fv-source-main">
      <h2 id="source-title">Otomatik kaynak</h2>
      <span className={'fv-source-badge' + (disabled || failed || info?.stale || !info ? ' delayed' : '')} role="status">{status}</span>
    </div>
    {info && <div className="fv-source-last">Son başarılı liste <b>{timeLabel(info.lastSuccess)}</b>
      {info.lastSuccess > 0 && info.lastCount > 0 ? <span> · {info.lastCount} ilan</span> : null}</div>}
  </div>;
}

function SourceInfo({ info }: { info?: SyncInfo }) {
  if (!info) return null;
  return <details className="fv-source-info">
    <summary>Teknik ayrıntılar</summary>
    <dl>
      <div><dt>Kaynak</dt><dd>{{ json:'JSON', html:'HTML', disabled:'Kapalı' }[info.feedMode] || '—'}</dd></div>
      <div><dt>Son deneme (TSİ)</dt><dd>{timeLabel(info.lastRun)}</dd></div>
      <div><dt>Son tam güncelleme</dt><dd>{timeLabel(info.lastComplete)}</dd></div>
      <div><dt>Başarısız deneme</dt><dd>{info.failedRounds || 0}</dd></div>
      {info.feedMode !== 'disabled' && info.nextAttempt > Date.now() &&
        <div><dt>Yeniden deneme (TSİ)</dt><dd>{timeLabel(info.nextAttempt)}</dd></div>}
    </dl>
    {info.reason && <p className="hint">{info.reason}{Number(info.code) >= 400 && ' (HTTP ' + info.code + ')'}</p>}
  </details>;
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
  const [detachedLocks, setDetachedLocks] = useState<DetachedLock[]>([]);
  const [pending, setPending] = useState<number>();
  const [excluded, setExcluded] = useState<Record<string, string>>();
  const [syncInfo, setSyncInfo] = useState<SyncInfo>();
  const [switching, setSwitching] = useState('');
  const switchingRef = useRef(false);
  const [archiveError, setArchiveError] = useState('');
  const [switchError, setSwitchError] = useState('');
  const revision = useRef(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = useCallback(() => {
    // A poll started before a write must not restore a removed card or an old lock.
    revision.current++;
    setRefreshKey(revision.current);
    setExcluded(undefined);
  }, []);
  const [events, setEvents] = useState<{ id: number; kind: string; detail: string | null; created_at: number; name: string | null }[]>([]);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportTotal, setReportTotal] = useState(0);
  const [reportCursors, setReportCursors] = useState<number[]>([]);
  const [nextBefore, setNextBefore] = useState<number | null>(null);
  const before = reportCursors.at(-1);
  const [reportError, setReportError] = useState(false);
  const [clearError, setClearError] = useState('');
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
        setDetachedLocks(next.detachedLocks || []);
        setPending(next.supportPending);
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

  async function deleteDetached(item: DetachedLock) {
    if (switchingRef.current || clickError) return;
    const label = item.name || item.escortId;
    if (!window.confirm('“' + label + '” için eski kayıt ve kilit silinsin mi? İlan kaynağa yeniden eklenirse siteye geri gelebilir. Bu işlem geri alınamaz.')) return;
    switchingRef.current = true;
    setSwitching(item.escortId);
    setArchiveError('');
    setNotice('');
    try {
      await manage({ action: 'deleteDetached', escortId: item.escortId, version: item.version, confirmed: true });
      setDetachedLocks(old => old.filter(row => row.escortId !== item.escortId));
      setNotice(label + ' için eski kayıt silindi.');
    } catch (err) {
      setArchiveError((err as Error).message || 'Kayıt silinemedi.');
    } finally {
      switchingRef.current = false;
      setSwitching('');
      refresh();
    }
  }

  async function toggleSource(profileId: string, name: string, locked: boolean, detached = false) {
    if (switchingRef.current) return;
    if (detached && !window.confirm('“' + (name || profileId) + '” şu an listede yok. Kilit kaldırılırsa kart kaynağa döndüğünde yeniden gösterilebilir. Kilit kaldırılsın mı?')) return;
    switchingRef.current = true;
    setSwitching(profileId);
    setSwitchError('');
    setArchiveError('');
    setNotice('');
    try {
      const target = detached ? { escortId: profileId } : { profileId };
      const next = await manage({ action: 'sourceToggle', ...target, expectedLocked: locked, locked: !locked });
      if (next.homeNames) setHomeNames(next.homeNames);
      if (detached) setDetachedLocks(old => old.filter(item => item.escortId !== profileId));
      else {
        setLocks(old => ({ ...old, [profileId]: next.locked }));
        setProfiles(old => old.map(p => p._id === profileId ? { ...p, visible: !next.locked } : p));
      }
      setNotice((name || 'Profil') + (next.locked ? ' kapatıldı.' : ' için kilit kaldırıldı.'));
    } catch (err) {
      (detached ? setArchiveError : setSwitchError)((err as Error).message || 'Kart durumu değiştirilemedi.');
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
        const d = await manage({ action: 'events', before });
        if (mounted) {
          if (before && !d.events.length) { setReportCursors([]); return; }
          setEvents(d.events);
          setReportTotal(d.total);
          setNextBefore(d.nextBefore);
          setReportError(false);
          setReportLoaded(true);
        }
      } catch { if (mounted) setReportError(true); }
      finally { loading = false; }
    };
    setReportLoaded(false);
    void load();
    const timer = window.setInterval(load, 60000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, [reportOpen, clearing, before]);

  async function clearReport() {
    if (clearing || before || !events.length) return;
    const throughId = events[0].id;
    if (!window.confirm('Son 7 gündeki ' + reportTotal + ' değişiklik kaydı (tüm sayfalar, #' + throughId + ' ve öncesi) ve bunlara ait bekleyen bildirimler silinecek. Yeni kayıtlar korunacak. Devam edilsin mi?')) return;
    setClearing(true);
    setClearError('');
    try {
      await manage({ action: 'clearEvents', throughId });
      setEvents([]);
      setReportLoaded(false);
      setNotice('Seçilen dönemin raporu temizlendi.');
    } catch (err) {
      setClearError((err as Error).message || 'Rapor temizlenemedi.');
    } finally {
      setClearing(false);
    }
  }

  return <>
    {notice && <div className="notice" role="status">{notice}</div>}
    <main className="admin-shell">
      <style>{'.admin-shell .fv-source{padding:17px 21px;min-width:0}.fv-source-strip,.fv-source-main,.fv-folds,.fv-old-actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px}.fv-source-strip{justify-content:space-between}.admin-shell .fv-source-main h2{margin:0;font-size:18px;line-height:1.4}.fv-source-badge,.fv-archive summary span{font-size:12px;line-height:1.5;padding:3px 9px;border-radius:20px;background:#153829;color:#acf1c6;font-weight:600}.fv-source-badge.delayed{color:#ffd39c;background:#372816}.fv-source-last{color:#c7c7ca;font-size:14px}.fv-source-last b{color:#f5f5f5;font-weight:600}.fv-folds{gap:8px 24px;margin-top:12px;align-items:flex-start}.admin-shell .fv-folds details{margin:0;min-width:0;max-width:100%}.fv-folds details[open]{flex-basis:100%}.admin-shell .fv-folds summary,.admin-shell .fv-archive summary{cursor:pointer;display:list-item;color:#b8b9bc;font-size:14px;line-height:1.6;font-weight:500;padding:3px 0}.fv-folds summary::marker,.fv-archive summary::marker{color:#909195;font-size:.86em}.admin-shell .fv-folds summary:hover,.admin-shell .fv-archive summary:hover{color:white}.fv-source-info dl{display:flex;flex-wrap:wrap;gap:14px 28px;margin:13px 0 9px}.fv-source-info dt,.fv-old-info small{color:#a9acb1;font-size:13px}.fv-source-info dd{margin:4px 0 0;font-size:14px}.fv-archive{margin:20px 0 10px;padding:12px 3px;border-top:1px solid #333}.fv-archive summary span{margin-left:5px;color:#c8c8cc;background:#292a2c}.fv-archive ul{padding:0;margin:0;list-style:none}.fv-archive li{border-top:1px solid #303031;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:13px 0}.fv-old-info{display:grid;gap:4px;font-size:15px;overflow-wrap:anywhere}.fv-old-actions{gap:8px}.admin-shell .fv-old-actions button{background:#202020;border:1px solid #464646;color:#e2e2e2;font-size:14px;min-height:38px;padding:7px 14px;border-radius:7px;cursor:pointer}.admin-shell .fv-old-actions .fv-remove{color:#ffa8ab;border-color:#704244;background:#2c1a1c}.admin-shell .fv-old-actions button:hover{border-color:currentColor}.admin-shell .fv-old-actions button:disabled{opacity:.5;cursor:default}@media(max-width:570px){.admin-shell .fv-source{padding:14px}.fv-source-main,.fv-folds{gap:6px 12px}.fv-source-last{font-size:13px}.fv-old-actions button{flex:auto}.fv-old-actions{width:100%}.admin-shell .fv-old-actions button{min-height:42px}.fv-source-info dl{gap:13px 19px}.fv-folds .report-item{grid-template-columns:auto minmax(0,1fr);gap:5px 12px}.fv-folds .report-name,.fv-folds .report-detail{grid-column:1/-1;overflow-wrap:anywhere}}'}</style>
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
      {metrics && <p className="visitor-metrics-note" title="Aktif ziyaretçi sayısı son 5 dakikayı kapsar. Saatler Türkiye saatidir.">
        Güncellendi {new Date(metrics.asOf).toLocaleTimeString('tr-TR', {timeZone:'Europe/Istanbul'})} · Son ziyaret {metrics.lastRecordedAt ? new Date(metrics.lastRecordedAt).toLocaleString('tr-TR', {timeZone:'Europe/Istanbul'}) : 'Henüz yok'}
      </p>}
      <section className="panel fv-source" aria-labelledby="source-title">
        <SourceSummary info={syncInfo} loading={!clickStats && !clickError}/>
        {clickError && <p className="manual-error" role="alert">Kartlar ve kaynak durumu yenilenemedi. Görünen bilgiler eski olabilir. <button className="text-button" type="button" onClick={refresh}>Tekrar dene</button></p>}
        <div className="fv-folds">
        <SourceInfo info={syncInfo}/>
        <details className="source-report" onToggle={e => setReportOpen(e.currentTarget.open)}>
          <summary>Son 7 günün raporu</summary>
          {reportError && <p className="manual-error" role="alert">Rapor güncellenemedi. Liste yeniden kontrol edilecek.</p>}
          {clearError && <p className="manual-error" role="alert">{clearError}</p>}
          {reportLoaded ? <div className="report-tools" style={{ flexWrap: 'wrap' }}>
            <span className="hint">Toplam {reportTotal} kayıt · Sayfa {reportCursors.length + 1} · 7 günden eskiler otomatik silinir</span>
            <div className="manual-buttons">
              {before && <button className="button" type="button" onClick={() => setReportCursors(old => old.slice(0, -1))}>Daha yeni</button>}
              {nextBefore && <button className="button" type="button" onClick={() => setReportCursors(old => [...old, nextBefore])}>Daha eski</button>}
              {!before && <button className="text-button hint" type="button" disabled={clearing || reportError || !events.length}
                onClick={() => void clearReport()}>{clearing ? 'Temizleniyor…' : 'Tüm sayfaları temizle'}</button>}
            </div>
          </div> : !reportError && <p className="hint">Rapor yükleniyor…</p>}
          {reportLoaded && !reportError && !events.length && <p className="hint">Bu dönemde kayıtlı değişiklik yok.</p>}
          {reportLoaded && !!events.length && <ul className="report-list" key={before || 0}>{events.map(e => <li key={e.id} className={'report-item is-' + e.kind}>
            <time dateTime={new Date(e.created_at).toISOString()}>{timeLabel(e.created_at)}</time>
            <span className="report-kind">{({ new: 'Yeni ilan', back: 'İlan geri geldi', hidden: 'İlan kalktı', phone: 'Numara değişti', name: 'İsim değişti', swap: 'Fotoğraf değişti' } as Record<string, string>)[e.kind] || e.kind}</span>
            <span className="report-name">{e.name || 'Bilinmeyen'}</span>
            {e.detail && <span className="report-detail" dir="ltr">{e.detail}</span>}
          </li>)}</ul>}
        </details>
        </div>
        {switchError && <p className="manual-error" role="alert">{switchError}</p>}
      </section>
      <ManualModels manage={manage} models={manualProfiles} setModels={setManualProfiles} clickStats={clickStats}
        homeNames={homeNames} refresh={refresh} loadError={manualError} excluded={excluded}/>
      <section className="profile-manager" aria-labelledby="profiles-title">
        <div className="row-heading">
          <h2 id="profiles-title">Otomatik profil kartları ({profiles.length})</h2>
        </div>
        <p className="hint">Kaynak adının altında ana sayfada görünen ad yer alır. Açık ve kapalı bilgisi kartın kilidini gösterir.</p>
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
              {!locked && <PublicationStatus id={id} excluded={excluded}/>}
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
          </div>
          <p className="hint">Reklam görseline bir bağlantı eklersen tıklanınca yeni sekmede açılır.</p>
          {error && <p className="error hint" role="alert">{error}</p>}
          <button className="button primary" disabled={busy}>{busy ? 'Kaydediliyor…' : 'Site ayarlarını kaydet'}</button>
        </form>
      </details>
      <TrafficSources/>
      <SystemHealth syncInfo={syncInfo}/>
      <SupportInbox manage={manage} pending={pending} onChange={refresh}/>
      {!!detachedLocks.length && <details className="fv-archive">
        <summary>Eski kilitli kartlar <span>{detachedLocks.length}</span></summary>
        <p className="hint">Bunlar artık kaynak listesinde görünmeyen ilanlar. Silersen kilit de kalkar ve ilan kaynağa döndüğünde yeniden eklenebilir.</p>
        <ul>{detachedLocks.map(item => <li key={item.escortId}>
          <div className="fv-old-info"><strong><bdi>{item.name || 'İsimsiz ilan'}</bdi></strong>
            <small>{item.suffix ? '•••• ' + item.suffix + ' · ' : ''}Son görülme {timeLabel(item.lastSeen)}</small>
          </div>
          <div className="fv-old-actions">
            <button type="button" disabled={!!switching || clickError} aria-label={(item.name || item.escortId) + ' kilidini kaldır'}
              onClick={() => void toggleSource(item.escortId, item.name, true, true)}>Kilidi kaldır</button>
            <button type="button" className="fv-remove" disabled={!!switching || clickError || !item.version}
              aria-label={(item.name || item.escortId) + ' eski kaydını sil'} onClick={() => void deleteDetached(item)}>Sil</button>
          </div>
        </li>)}</ul>
        {archiveError && <p className="manual-error" role="alert">{archiveError}</p>}
      </details>}
    </main>
  </>;
}

