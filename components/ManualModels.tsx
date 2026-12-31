import { useRef, useState } from 'react';
import { profileDestination } from '../lib/profile-link';
import { targetKey } from '../lib/card-target.mjs';

type Action = 'whatsapp' | 'click';
export type ManualProfile = { _id: string; title: string; photo: string; link: string; actionType: Action };
type Props = {
  manage: (body: Record<string, unknown>) => Promise<{ profiles: ManualProfile[] }>;
  models: ManualProfile[] | null;
  setModels: (models: ManualProfile[]) => void;
  refresh: () => void;
  loadError: boolean;
  homeNames: Record<string, string>;
  excluded?: Record<string, string>;
  targets: Map<string, { _id: string; title: string }[]>;
  clickStats: { today: Record<string, number>; yesterday: Record<string, number> } | null;
};
const whatsappHosts = new Set(['wa.me', 'www.wa.me', 'whatsapp.com', 'www.whatsapp.com', 'api.whatsapp.com', 'web.whatsapp.com']);

export function PublicationStatus({ id, link, targets, excluded }: Pick<Props, 'targets' | 'excluded'> & { id: string; link: string }) {
  const group = targets.get(targetKey(link));
  const reason = excluded?.[id];
  if (!reason && (!group || group.length < 2)) return null;
  const live = excluded && group?.filter(row => !excluded[row._id]);
  return <small style={{ whiteSpace: 'normal', overflowWrap: 'anywhere', color: reason ? '#ffb7bd' : '#ffdb93' }}>
    {reason && <>Yayında değil · {reason} </>}
    {group && group.length > 1 && <>Aynı bağlantıyla {group.length} kayıt var.{' '}
      {!live ? 'Yayın durumu kontrol ediliyor.' : !live.length ? 'Yayında olan yok.' :
        live.some(row => row._id === id) ? 'Bu kart yayında.' : <>Yayındaki kayıt · <bdi>{live.map(row => row.title).join(', ')}</bdi></>}
    </>}
  </small>;
}

export default function ManualModels({ manage, models, setModels, clickStats, refresh, loadError, homeNames, targets, excluded }: Props) {
  const [adding, setAdding] = useState(false);
  const [link, setLink] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const disabled = !models || busy;
  let destination = '';
  try { destination = profileDestination(link); } catch { /* Show validation on submit. */ }
  const actionType = destination && whatsappHosts.has(new URL(destination).hostname) ? 'whatsapp' : 'click';

  const matching = destination ? targets.get(targetKey(destination)) : undefined;

  function resetForm() {
    setLink('');
    setAdding(false);
  }

  async function update(request: () => ReturnType<Props['manage']>, message: string) {
    if (disabled || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    setStatus('İşlem sürüyor…');
    try {
      const data = await request();
      setModels(data.profiles);
      resetForm();
      setStatus(message);
    } catch (err) {
      setStatus('');
      setError((err as Error).message || 'İşlem tamamlanamadı.');
    } finally {
      refresh();
      submitting.current = false;
      setBusy(false);
    }
  }

  return <section className="manual-models panel" id="manuel-modeller" aria-labelledby="manual-title">
    <div className="manual-heading">
      <div>
        <h2 id="manual-title">Manuel modeller {models && <span>({models.length})</span>}</h2>
        <p className="hint">Kayıt adı panelde sabit kalır. Ana sayfadaki ad ve temsili fotoğraf 12 saatlik döngüde yenilenir. Altıncı saatte fotoğraf dengesi kontrol edilir.</p>
        <p className="hint">Bugün daha az tıklanan kartlar öne çıkar. Eşit tıklamadaki kartlar 5 dakikada bir sırayla öne geçer. Manuel kayıtlar sen kaldırana kadar panelde kalır.</p>
      </div>
      {!adding && <button className="button primary" type="button" disabled={disabled}
        onClick={() => { setAdding(true); setError(''); setStatus(''); }}>+ Model ekle</button>}
    </div>
    {adding && <form className="manual-form" onSubmit={e => {
      e.preventDefault();
      const fields = new FormData(e.currentTarget);
      const title = String(fields.get('title') || '').trim();
      if (!title) return setError('Model adını gir.');
      if (!destination.startsWith('https://')) return setError('Geçerli bir telefon numarası veya HTTPS adresi gir.');
      if (!fields.has('consent')) return setError('Yayın iznini doğrula.');
      void update(() => manage({ action: 'manualCreate', title, link: destination, actionType, consent: true }), title + ' eklendi.');
    }}>
      <fieldset disabled={disabled}>
        <label className="field">Paneldeki model adı<input name="title" maxLength={60} autoFocus required autoComplete="off"/></label>
        <label className="field manual-link">WhatsApp numarası veya web adresi
          <input type="text" value={link} maxLength={2048} placeholder="+90 5… veya https://ornek.com" autoComplete="off" required onChange={e => setLink(e.target.value)}/>
          <span className="hint" dir="auto">{destination.startsWith('https://') ? (actionType === 'whatsapp' ? 'WhatsApp' : 'Web') + ' → ' + destination : 'Yabancı numaralarda + işaretini ve ülke kodunu kullan.'}</span>
          {matching?.length ? <span className="hint" role="status">Aynı bağlantı kayıtlı · <bdi>{matching.map(row => row.title).join(', ')}</bdi>. Ana sayfada aynı hedef için tek kart gösterilir.</span> : null}
        </label>
        <label className="checkbox"><input type="checkbox" name="consent" required/>
          Modelin 18 yaşını doldurduğunu, adını ve iletişim bilgilerini yayınlama ve havuzdaki fotoğrafları temsili olarak kullanma iznim olduğunu doğruluyorum.
        </label>
        <div className="manual-buttons">
          <button className="button primary" type="submit">{busy ? 'Yayınlanıyor…' : 'Modeli yayınla'}</button>
          <button className="button" type="button" onClick={() => { resetForm(); setError(''); setStatus(''); }}>Vazgeç</button>
        </div>
      </fieldset>
    </form>}
    {(error || loadError) && <div className="manual-error" role="alert">{error || 'Manuel kayıtlar güncellenemedi.'}
      <button className="text-button" type="button" disabled={busy} onClick={() => { setError(''); refresh(); }}>Listeyi yenile</button>
    </div>}
    <div className="manual-status" role="status">{!models && !loadError ? 'Manuel modeller yükleniyor…' : status}</div>
    {!!models?.length && <ul className="manual-cards">{[...models].sort((a, b) => (clickStats?.today[a._id] ?? 0) - (clickStats?.today[b._id] ?? 0)).map(model =>
      <li key={model._id}>
        {model.photo ? <img src={model.photo} alt="Temsili fotoğraf" loading="lazy" width="48" height="60"/> : <span className="manual-placeholder" aria-hidden="true">—</span>}
        <div>
          <strong title={model.title}><bdi>{model.title}</bdi></strong>
          {homeNames[model._id] && <small className="profile-tab-home-name" style={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>Ana sayfa · <bdi>{homeNames[model._id]}</bdi></small>}
          <small dir="ltr" title={model.link}>{model.link}</small>
          <small>{model.photo ? 'Havuzdan otomatik' : 'Uygun fotoğraf bekleniyor'}</small>
          <PublicationStatus id={model._id} link={model.link} targets={targets} excluded={excluded}/>
          <div className="manual-clicks" title="Kart bağlantısına yapılan tıklama sayısı">
            <span>Bugün <b>{clickStats ? clickStats.today[model._id] ?? 0 : '—'}</b></span>
            <span>Dün <b>{clickStats ? clickStats.yesterday[model._id] ?? 0 : '—'}</b></span>
          </div>
        </div>
        <button className="button danger" type="button" aria-label={model.title + ' modelini kaldır'} disabled={disabled || adding}
          onClick={() => {
            if (!window.confirm('“' + model.title + '” modeli siteden kaldırılacak. Devam etmek istiyor musun?')) return;
            void update(() => manage({ action: 'manualDelete', id: model._id }), model.title + ' kaldırıldı.');
          }}>Kaldır</button>
      </li>
    )}</ul>}
  </section>;
}
