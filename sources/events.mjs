import {db} from './db.mjs';

db.exec(`CREATE TABLE IF NOT EXISTS source_notification_queue(
  id INTEGER PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL, detail TEXT
)`);
export const logEvent=(id,kind,name,detail)=>{
  db.exec('SAVEPOINT source_event');
  try {
    const event = db.prepare('INSERT INTO source_changes(escort_id,kind,detail,created_at) VALUES(?,?,?,?)')
      .run(id,kind,detail||null,Date.now());
    db.prepare('INSERT INTO source_notification_queue(id,kind,name,detail) VALUES(?,?,?,?)')
      .run(event.lastInsertRowid,kind,name||id,detail||null);
    db.exec('RELEASE source_event');
  } catch (error) {
    db.exec('ROLLBACK TO source_event; RELEASE source_event');
    throw error;
  }
};
