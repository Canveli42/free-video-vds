import { reportReasons } from './support-copy.mjs';

const trDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit',
});
const pageSize = 50;
const redact = `reviewed = 1, profile_id = NULL, profile_name = NULL,
                message = '', reason = '', created_at = 0, day = '', rate_key = ''`;

export function createSupportStore(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS support_messages (
      id INTEGER PRIMARY KEY, profile_id TEXT, profile_name TEXT, reason TEXT NOT NULL,
      message TEXT NOT NULL, created_at INTEGER NOT NULL, day TEXT NOT NULL,
      rate_key TEXT NOT NULL, reviewed INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS support_messages_inbox ON support_messages(reviewed, id DESC);
    CREATE TABLE IF NOT EXISTS support_daily_limits (
      day TEXT NOT NULL, rate_key TEXT NOT NULL, used INTEGER NOT NULL, PRIMARY KEY(day, rate_key)
    ) WITHOUT ROWID;
  `);
  const expireKeys = db.prepare('DELETE FROM support_daily_limits WHERE day < ?');
  const expire = today => expireKeys.run(today).changes;

  // Migrate the legacy inbox atomically. Keep today's quota, including reviewed
  // cases, but never carry a sender key into the message history. Clearing the
  // old fields in the same transaction makes the migration safe to re-run.
  db.exec('SAVEPOINT support_redaction');
  try {
    const today = trDay.format(new Date());
    expire(today);
    db.prepare(`
      INSERT INTO support_daily_limits (day, rate_key, used)
      SELECT day, rate_key, COUNT(*) FROM support_messages
      WHERE day = ? AND rate_key <> '' GROUP BY day, rate_key
      ON CONFLICT(day, rate_key) DO UPDATE SET used = used + excluded.used
    `).run(today);
    db.exec(`
      UPDATE support_messages SET ${redact} WHERE reviewed = 1 AND
        (profile_id IS NOT NULL OR profile_name IS NOT NULL OR message <> '' OR reason <> ''
         OR created_at <> 0 OR day <> '' OR rate_key <> '');
      UPDATE support_messages SET day = '', rate_key = '' WHERE day <> '' OR rate_key <> '';
      DROP INDEX IF EXISTS support_messages_rate;
      RELEASE support_redaction;
    `);
  } catch (error) {
    db.exec('ROLLBACK TO support_redaction; RELEASE support_redaction');
    throw error;
  }
  const reserve = db.prepare(`
    INSERT INTO support_daily_limits (day, rate_key, used) VALUES (?, ?, 1)
    ON CONFLICT(day, rate_key) DO UPDATE SET used = used + 1 WHERE used < 8
  `);
  const insert = db.prepare(`
    INSERT INTO support_messages (profile_id, profile_name, reason, message, created_at, day, rate_key)
    VALUES (?, ?, ?, ?, ?, '', '')
  `);
  const select = db.prepare(`
    SELECT id, profile_id AS profileId, profile_name AS profileName, reason, message, created_at AS createdAt
    FROM support_messages WHERE reviewed = 0 AND id < ? ORDER BY id DESC LIMIT ?
  `);
  const count = db.prepare('SELECT COUNT(*) AS n FROM support_messages WHERE reviewed = 0');
  const pending = () => count.get().n;
  const review = db.prepare(`UPDATE support_messages SET ${redact} WHERE id = ? AND reviewed = 0`);
  function page(before) {
    const cursor = Number.isSafeInteger(before) && before > 0 ? before : Number.MAX_SAFE_INTEGER;
    const messages = select.all(cursor, pageSize + 1);
    const more = messages.length > pageSize;
    if (more) messages.pop();
    return { messages, total: pending(), nextBefore: more ? messages.at(-1).id : null };
  }

  return {
    pending, expire, page,
    submit({ profile, reason, message, day, rateKey }) {
      if (typeof message !== 'string' || message.length > 1000) return 400;
      const details = message.trim();
      if (profile ? !reportReasons.includes(reason) : reason !== 'contact' || !details) return 400;
      db.exec('SAVEPOINT support_submit');
      try {
        expire(day);
        const allowed = reserve.run(day, rateKey).changes > 0;
        if (allowed) insert.run(profile?.id ?? null, profile?.name ?? null, reason, details, Date.now());
        db.exec('RELEASE support_submit');
        return allowed ? 201 : 429;
      } catch (error) {
        db.exec('ROLLBACK TO support_submit; RELEASE support_submit');
        throw error;
      }
    },
    inbox: () => page().messages,
    markReviewed(id) {
      return Number.isSafeInteger(id) && id > 0 && review.run(id).changes > 0;
    },
  };
}
