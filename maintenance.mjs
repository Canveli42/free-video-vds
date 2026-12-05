// Retain today and the previous two Istanbul calendar days; archive older daily totals.
export function setupMaintenance(db) {
 db.exec(`CREATE TABLE IF NOT EXISTS visitor_daily_archive(day TEXT PRIMARY KEY,total INTEGER NOT NULL,last_seen INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS source_daily_archive(day TEXT NOT NULL,source TEXT NOT NULL,total INTEGER NOT NULL,PRIMARY KEY(day,source));
 CREATE TABLE IF NOT EXISTS profile_metric_archive(profile_id TEXT NOT NULL,kind TEXT NOT NULL,total INTEGER NOT NULL,PRIMARY KEY(profile_id,kind));`);
}
export function compactHistory(db,today,limit=1000) {
 const cutoff=new Date(Date.parse(today+'T12:00:00Z')-2*86400000).toISOString().slice(0,10);
 db.exec('BEGIN IMMEDIATE');
 try {
  const visitors=db.prepare('SELECT rowid,day,last_seen FROM visitors WHERE day<? ORDER BY day LIMIT ?').all(cutoff,limit);
  const add=db.prepare('INSERT INTO visitor_daily_archive(day,total,last_seen) VALUES(?,1,?) ON CONFLICT(day) DO UPDATE SET total=total+1,last_seen=MAX(last_seen,excluded.last_seen)');
  const del=db.prepare('DELETE FROM visitors WHERE rowid=?');
  for(const r of visitors){add.run(r.day,r.last_seen);del.run(r.rowid)}
  const sources=db.prepare(`SELECT s.rowid,s.day,s.source,s.id,
    (SELECT COUNT(*) FROM traffic_entries e WHERE e.day=s.day AND e.id=s.id) AS entries
    FROM traffic_sources s WHERE s.day<? ORDER BY s.day LIMIT ?`).all(cutoff,limit);
  const addSource=db.prepare(`INSERT INTO source_daily_archive(day,source,total,entries,returning_days,repeat_entries)
    VALUES(?,?,1,?,?,?) ON CONFLICT(day,source) DO UPDATE SET total=total+1,
    entries=entries+excluded.entries,returning_days=returning_days+excluded.returning_days,
    repeat_entries=repeat_entries+excluded.repeat_entries`);
  const delEntries=db.prepare('DELETE FROM traffic_entries WHERE day=? AND id=?');
  const delSource=db.prepare('DELETE FROM traffic_sources WHERE rowid=?');
  for(const r of sources){
   addSource.run(r.day,r.source,r.entries,Number(r.entries>1),Math.max(r.entries-1,0));
   delEntries.run(r.day,r.id);
   delSource.run(r.rowid);
  }
  db.exec('COMMIT');return {visitors:visitors.length,sources:sources.length};
 } catch(e){db.exec('ROLLBACK');throw e}
}

// Preserve lifetime totals; keep the latest 90 Istanbul calendar days as daily detail.
export function compactProfileMetrics(db,today,limit=1000){
 const cutoff=new Date(Date.parse(today+'T12:00:00Z')-89*86400000).toISOString().slice(0,10);
 const result={clicks:0,views:0};
 db.exec('BEGIN IMMEDIATE');
 try{
  const add=db.prepare('INSERT INTO profile_metric_archive(profile_id,kind,total) VALUES(?,?,?) ON CONFLICT(profile_id,kind) DO UPDATE SET total=total+excluded.total');
  for(const kind of ['clicks','views']){
   const rows=db.prepare('SELECT rowid,profile_id,total FROM '+kind+' WHERE day<? ORDER BY day LIMIT ?').all(cutoff,limit);
   const del=db.prepare('DELETE FROM '+kind+' WHERE rowid=?');
   for(const row of rows){add.run(row.profile_id,kind,row.total);del.run(row.rowid)}
   result[kind]=rows.length;
  }
  db.exec('COMMIT');return result;
 }catch(e){db.exec('ROLLBACK');throw e}
}
