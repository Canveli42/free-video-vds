import { useEffect, useState } from 'react';
import { supportCopy } from '../lib/support-copy.mjs';

type Message = {
  id: number; profileId: string | null; profileName: string | null;
  reason: keyof typeof supportCopy.tr.reasons | 'contact'; message: string; createdAt: number;
};
type Page = { messages: Message[]; total: number; nextBefore: number | null };
type Props = {
  manage: (body: Record<string, unknown>, signal?: AbortSignal) => Promise<any>;
  pending?: number;
  onChange: () => void;
};

export default function SupportInbox({ manage, pending, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState<Page | null>(null);
  const [cursors, setCursors] = useState<number[]>([]);
  const [reload, setReload] = useState(0);
  const [reviewing, setReviewing] = useState(false);
  const [error, setError] = useState('');
  const before = cursors.at(-1);
  const busy = reviewing || (!page && !error);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setPage(null);
    setError('');
    manage({ action: 'supportInbox', before }, controller.signal).then((data: Page) => {
      if (controller.signal.aborted) return;
      if (before && !data.messages.length) setCursors([]);
      else setPage(data);
    }).catch(() => {
      if (!controller.signal.aborted) setError('Bildirimler yüklenemedi. Yeniden dene.');
    });
    return () => controller.abort();
  }, [manage, open, before, reload, pending]);

  async function markReviewed(id: number) {
    if (busy || !window.confirm('Bildirim #' + id + ' incelendi olarak işaretlensin mi? Mesaj ve profil bilgileri destek kutusundan kalıcı olarak silinecek. Profilin yayın durumu değişmez.')) return;
    setReviewing(true);
    setError('');
    try {
      await manage({ action: 'supportReviewed', id });
      setPage(null);
      setReload(n => n + 1);
      onChange();
    } catch {
      setError('İnceleme kaydedilemedi. Bildirim daha önce incelenmiş olabilir.');
    } finally {
      setReviewing(false);
    }
  }

  return <details className="panel support-inbox" id="bildirimler" onToggle={event => {
    setOpen(event.currentTarget.open);
    if (!event.currentTarget.open) { setCursors([]); setPage(null); setError(''); }
  }}>
    <summary>Profil bildirimleri ve iletişim · Bekleyen {page?.total ?? pending ?? '—'}</summary>
    {open && <>
      <div className="manual-buttons">
        <button className="button" type="button" disabled={busy} onClick={() => setReload(n => n + 1)}>Yenile</button>
        {before && <button className="button" type="button" disabled={busy} onClick={() => setCursors(old => old.slice(0, -1))}>Daha yeni</button>}
        <span className="hint">Sayfa {cursors.length + 1}</span>
        {page?.nextBefore && <button className="button" type="button" disabled={busy} onClick={() => setCursors(old => [...old, page.nextBefore!])}>Daha eski</button>}
      </div>
      {busy && <p role="status">{reviewing ? 'Kaydediliyor…' : 'Yükleniyor…'}</p>}
      {error && <p role="alert" className="manual-error">{error}</p>}
      {page?.messages.length === 0 && <p>İncelenecek bildirim yok.</p>}
      {!!page?.messages.length && <ul className="support-messages">
        {page.messages.map(item => <li key={item.id} style={{ flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 240px' }}>
            <strong>#{item.id} · <bdi>{item.profileName || 'Siteyle iletişim'}</bdi></strong>
            {item.profileId && <p className="hint">Profil kimliği · <bdi>{item.profileId}</bdi></p>}
            <p>{item.reason === 'contact' ? 'Genel mesaj' : supportCopy.tr.reasons[item.reason]}</p>
            {item.message && <p dir="auto">{item.message}</p>}
            <time dateTime={new Date(item.createdAt).toISOString()}>{new Date(item.createdAt).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' })}</time>
          </div>
          <button className="button" type="button" disabled={busy} onClick={() => void markReviewed(item.id)}>İncelendi</button>
        </li>)}
      </ul>}
    </>}
  </details>;
}
