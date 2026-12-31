import {db} from './db.mjs';

// The scheduler and the sync service use separate SQLite connections. Never
// upgrade a stale read snapshot or hold the write lock over a network call.
db.exec('PRAGMA busy_timeout=5000');
db.exec(`CREATE TABLE IF NOT EXISTS source_notification_queue(
  id INTEGER PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL, detail TEXT
)`);
export function sourceWrite(fn) {
  const nested=db.isTransaction;
  db.exec(nested?'SAVEPOINT source_write':'BEGIN IMMEDIATE');
  try {
    const result=fn();
    db.exec(nested?'RELEASE source_write':'COMMIT');
    return result;
  } catch(error) {
    if(db.isTransaction)db.exec(nested?'ROLLBACK TO source_write; RELEASE source_write':'ROLLBACK');
    throw error;
  }
}

export const logEvent=(id,kind,name,detail)=>{
  if(String(id).startsWith('manual-'))return;
  sourceWrite(()=>{
    const event = db.prepare('INSERT INTO source_changes(escort_id,kind,detail,created_at) VALUES(?,?,?,?)')
      .run(id,kind,detail||null,Date.now());
    // Older local pool owners participate in rotation but are not source adverts.
    if(String(id).startsWith('manual:'))return;
    db.prepare('INSERT INTO source_notification_queue(id,kind,name,detail) VALUES(?,?,?,?)')
      .run(event.lastInsertRowid,kind,name||id,detail||null);
  });
};
