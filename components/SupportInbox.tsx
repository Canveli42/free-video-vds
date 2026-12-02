import { useState } from 'react';
import { supportCopy } from '../lib/support-copy.mjs';

type Message = { id: number; profileName: string | null; reason: keyof typeof supportCopy.tr.reasons | 'contact'; message: string; createdAt: number };

export default function SupportInbox({ manage }: { manage: (body: Record<string, unknown>) => Promise<any> }) {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function refresh() {
    setBusy(true);
    setError(false);
    try {
      const data = await manage({ action: 'supportInbox' });
      setMessages(data.messages);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  async function markReviewed(id: number) {
    setBusy(true);
    setError(false);
    try {
      await manage({ action: 'supportReviewed', id });
      await refresh();
    } catch {
      setError(true);
      setBusy(false);
    }
  }

  return <details className="panel support-inbox" onToggle={event => { if (event.currentTarget.open) void refresh(); }}>
    <summary>Profil bildirimleri ve iletişim</summary>
    <button className="button" type="button" disabled={busy} onClick={refresh}>Yenile</button>
    {busy && <p role="status">Yükleniyor…</p>}
    {error && <p role="alert">İşlem tamamlanamadı. Tekrar dene.</p>}
    {messages?.length === 0 && <p>İncelenecek bildirim yok.</p>}
    {messages && messages.length > 0 && <ul className="support-messages">
      {messages.map(item => <li key={item.id}>
        <div>
          <strong dir="auto">{item.profileName || 'Siteyle iletişim'}</strong>
          <p>{item.reason === 'contact' ? 'Genel mesaj' : supportCopy.tr.reasons[item.reason]}</p>
          {item.message && <p dir="auto">{item.message}</p>}
          <time dateTime={new Date(item.createdAt).toISOString()}>{new Date(item.createdAt).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' })}</time>
        </div>
        <button className="button" type="button" disabled={busy} onClick={() => markReviewed(item.id)}>İncelendi</button>
      </li>)}
    </ul>}
  </details>;
}
