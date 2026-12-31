import {db} from './db.mjs';

// The scheduler and the sync service use separate SQLite connections. Never
// upgrade a stale read snapshot or hold the write lock over a network call.
// Keep the caller's busy timeout. The HTTP server has a shorter budget.
db.exec(`CREATE TABLE IF NOT EXISTS source_notification_queue(
  id INTEGER PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL, detail TEXT
);
CREATE TRIGGER IF NOT EXISTS source_queue_on_event_delete AFTER DELETE ON source_changes
BEGIN DELETE FROM source_notification_queue WHERE id=OLD.id; END;`);
export function sourceWrite(fn) {
  const nested=db.isTransaction;
  db.exec(nested?'SAVEPOINT source_write':'BEGIN IMMEDIATE');
  try {
    const result=fn();
    if(result&&typeof result.then==='function')throw TypeError('Asynchronous source write');
    db.exec(nested?'RELEASE source_write':'COMMIT');
    return result;
  } catch(error) {
    if(db.isTransaction)db.exec(nested?'ROLLBACK TO source_write; RELEASE source_write':'ROLLBACK');
    throw error;
  }
}

const retention=7*86400000;
const phoneChange='Numara değişti';
const safeText=value=>String(value||'')
  .replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu,' ')
  .replace(/\+?\d(?:[().\s-]*\d){7,}/g,'***').trim().slice(0,500);

// Legacy events contain full old and new phone numbers. Redact both stores
// before the panel or the automatic delivery job can read them.
export function purgeSourceEvents(now=Date.now()){
  return sourceWrite(()=>{
    db.prepare('DELETE FROM source_changes WHERE created_at<?').run(now-retention);
    db.exec(`DELETE FROM source_notification_queue AS q
      WHERE NOT EXISTS (SELECT 1 FROM source_changes c WHERE c.id=q.id AND c.kind=q.kind
        AND c.escort_id NOT GLOB 'manual[-:]*')`);
    db.prepare("UPDATE source_changes SET detail=? WHERE kind='phone' AND detail IS NOT ?").run(phoneChange,phoneChange);
    db.prepare("UPDATE source_notification_queue SET detail=? WHERE kind='phone' AND detail IS NOT ?").run(phoneChange,phoneChange);
    const update=db.prepare('UPDATE source_notification_queue SET name=?,detail=? WHERE id=?');
    for(const row of db.prepare('SELECT id,name,detail FROM source_notification_queue').all()){
      const name=safeText(row.name),detail=safeText(row.detail)||null;
      if(name!==row.name||detail!==row.detail)update.run(name,detail,row.id);
    }
  });
}
purgeSourceEvents();

export const logEvent=(id,kind,name,detail)=>{
  if(String(id).startsWith('manual-'))return;
  const message=kind==='phone'?phoneChange:safeText(detail)||null;
  sourceWrite(()=>{
    const event = db.prepare('INSERT INTO source_changes(escort_id,kind,detail,created_at) VALUES(?,?,?,?)')
      .run(id,kind,message,Date.now());
    // Older local pool owners participate in rotation but are not source adverts.
    if(String(id).startsWith('manual:'))return;
    db.prepare('INSERT INTO source_notification_queue(id,kind,name,detail) VALUES(?,?,?,?)')
      .run(event.lastInsertRowid,kind,safeText(name||id),message);
  });
};
