// Retain today and the previous two Istanbul calendar days; archive older daily totals.
export function setupMaintenance(db) {
 db.exec(`CREATE TABLE IF NOT EXISTS visitor_daily_archive(day TEXT PRIMARY KEY,total INTEGER NOT NULL,last_seen INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS source_daily_archive(day TEXT NOT NULL,source TEXT NOT NULL,total INTEGER NOT NULL,PRIMARY KEY(day,source));`);
}
export function compactHistory(db,today,limit=1000) {
 const cutoff=new Date(Date.parse(today+'T12:00:00Z')-2*86400000).toISOString().slice(0,10);
 db.exec('BEGIN IMMEDIATE');
 try {
  const visitors=db.prepare('SELECT rowid,day,last_seen FROM visitors WHERE day<? ORDER BY day LIMIT ?').all(cutoff,limit);
  const add=db.prepare('INSERT INTO visitor_daily_archive(day,total,last_seen) VALUES(?,1,?) ON CONFLICT(day) DO UPDATE SET total=total+1,last_seen=MAX(last_seen,excluded.last_seen)');
  const del=db.prepare('DELETE FROM visitors WHERE rowid=?');
  for(const r of visitors){add.run(r.day,r.last_seen);del.run(r.rowid)}
  const sources=db.prepare('SELECT rowid,day,source FROM traffic_sources WHERE day<? ORDER BY day LIMIT ?').all(cutoff,limit);
  const addSource=db.prepare('INSERT INTO source_daily_archive(day,source,total) VALUES(?,?,1) ON CONFLICT(day,source) DO UPDATE SET total=total+1');
  const delSource=db.prepare('DELETE FROM traffic_sources WHERE rowid=?');
  for(const r of sources){addSource.run(r.day,r.source);delSource.run(r.rowid)}
  db.exec('COMMIT');return {visitors:visitors.length,sources:sources.length};
 } catch(e){db.exec('ROLLBACK');throw e}
}
