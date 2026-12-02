import { reportReasons } from './support-copy.mjs';

export function createSupportStore(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS support_messages (
      id INTEGER PRIMARY KEY, profile_id TEXT, profile_name TEXT, reason TEXT NOT NULL,
      message TEXT NOT NULL, created_at INTEGER NOT NULL, day TEXT NOT NULL,
      rate_key TEXT NOT NULL, reviewed INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS support_messages_rate ON support_messages(day, rate_key);
    CREATE INDEX IF NOT EXISTS support_messages_inbox ON support_messages(reviewed, id DESC);
  `);
  const insert = db.prepare(`
    INSERT INTO support_messages (profile_id, profile_name, reason, message, created_at, day, rate_key)
    SELECT ?, ?, ?, ?, ?, ?, ?
    WHERE (SELECT COUNT(*) FROM support_messages WHERE day = ? AND rate_key = ?) < 8
  `);
  const select = db.prepare(`
    SELECT id, profile_name AS profileName, reason, message, created_at AS createdAt
    FROM support_messages WHERE reviewed = 0 ORDER BY id DESC LIMIT 50
  `);
  const review = db.prepare('UPDATE support_messages SET reviewed = 1 WHERE id = ?');

  return {
    submit({ profile, reason, message, day, rateKey }) {
      if (typeof message !== 'string' || message.length > 1000) return 400;
      const details = message.trim();
      if (profile ? !reportReasons.includes(reason) : reason !== 'contact' || !details) return 400;
      const result = insert.run(profile?.id ?? null, profile?.name ?? null, reason, details, Date.now(), day, rateKey, day, rateKey);
      return result.changes ? 201 : 429;
    },
    inbox: () => select.all(),
    markReviewed(id) {
      return Number.isSafeInteger(id) && id > 0 && review.run(id).changes > 0;
    },
  };
}
