import { createHash } from 'node:crypto';

// The caller supplies the Istanbul dayKey and an already validated browser ID.
// Separate daily keys for each scope. Long-lived totals have no visitor identifiers.
function browserKey(day, id, scope) {
  return createHash('sha256').update(scope).update('\0').update(day).update('\0').update(id).digest();
}

export function setupMessenger(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS messenger_visitors (
      scope TEXT NOT NULL CHECK(scope IN ('messenger','site')),
      day TEXT NOT NULL, browser BLOB NOT NULL, country TEXT NOT NULL,
      entries INTEGER NOT NULL DEFAULT 1, clicks INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, scope, browser)
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS messenger_daily (
      scope TEXT NOT NULL CHECK(scope IN ('messenger','site')),
      day TEXT NOT NULL, country TEXT NOT NULL,
      visitors INTEGER NOT NULL, entries INTEGER NOT NULL,
      clickers INTEGER NOT NULL DEFAULT 0, clicks INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (scope, day, country)
    ) WITHOUT ROWID;

    CREATE TRIGGER IF NOT EXISTS messenger_first_entry
    AFTER INSERT ON messenger_visitors BEGIN
      INSERT INTO messenger_daily(scope,day,country,visitors,entries)
      VALUES (NEW.scope,NEW.day,NEW.country,1,1)
      ON CONFLICT(scope,day,country) DO UPDATE SET visitors=visitors+1, entries=entries+1;
    END;

    CREATE TRIGGER IF NOT EXISTS messenger_repeat_or_click
    AFTER UPDATE OF entries,clicks ON messenger_visitors BEGIN
      UPDATE messenger_daily SET
        entries=entries+(NEW.entries-OLD.entries),
        clicks=clicks+(NEW.clicks-OLD.clicks),
        clickers=clickers+(OLD.clicks=0 AND NEW.clicks>0)
      WHERE scope=NEW.scope AND day=NEW.day AND country=NEW.country;
    END;
  `);
}

// Call once per matching scope after upstream entry deduplication.
// Each write and its aggregate update participate in the caller's transaction.
export function recordMessengerEntry(db, day, id, country, scope = 'messenger') {
  if (typeof id !== 'string' || !id) return;
  const code = typeof country === 'string' && /^[a-zA-Z]{2}$/.test(country.trim())
    ? country.trim().toUpperCase() : 'ZZ';
  db.prepare(`INSERT INTO messenger_visitors(day,scope,browser,country) VALUES (?,?,?,?)
    ON CONFLICT(day,scope,browser) DO UPDATE SET entries=entries+1`)
    .run(day, scope, browserKey(day, id, scope), code);
}

export function recordMessengerClick(db, day, id, scope = 'messenger') {
  if (typeof id !== 'string' || !id) return;
  db.prepare('UPDATE messenger_visitors SET clicks=clicks+1 WHERE day=? AND scope=? AND browser=?')
    .run(day, scope, browserKey(day, id, scope));
}

export function compactMessenger(db, today, limit = 1000) {
  const cutoff = new Date(Date.parse(today+'T12:00:00Z')-2*86400000).toISOString().slice(0,10);
  return db.prepare(`DELETE FROM messenger_visitors WHERE (day,scope,browser) IN (
    SELECT day,scope,browser FROM messenger_visitors WHERE day<? ORDER BY day,scope,browser LIMIT ?
  )`).run(cutoff, limit).changes;
}

export function messengerDays(db, start, end, scope = 'messenger') {
  const rows = db.prepare(`SELECT day,country,visitors,entries,clickers,clicks
    FROM messenger_daily WHERE scope=? AND day BETWEEN ? AND ?
    ORDER BY day DESC, visitors DESC, country`).all(scope, start, end);
  const days = [];
  for (const row of rows) {
    if (days.at(-1)?.day !== row.day) {
      days.push({day:row.day, visitors:0, entries:0, clickers:0, clicks:0, countries:[]});
    }
    const day = days.at(-1);
    day.visitors += row.visitors;
    day.entries += row.entries;
    day.clickers += row.clickers;
    day.clicks += row.clicks;
    day.countries.push({code:row.country, visitors:row.visitors, clickers:row.clickers});
  }
  return days;
}
