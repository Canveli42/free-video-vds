import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';

test('existing data survives indexed startup; counters and midnight semantics remain correct',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'free-video-test-'));
 process.env.DATA_DIR=dir;
 const seed=new DatabaseSync(join(dir,'site.sqlite'));
 seed.exec("CREATE TABLE records(id TEXT PRIMARY KEY,kind TEXT NOT NULL,data TEXT NOT NULL); INSERT INTO records VALUES('settings','settings','{}'); CREATE TABLE visitors(id TEXT NOT NULL,day TEXT NOT NULL,last_seen INTEGER NOT NULL,PRIMARY KEY(id,day));");
 seed.prepare('INSERT INTO visitors VALUES(?,?,?)').run('old','2020-01-01',1);seed.close();
 const {db,dayKey,previousDay,metrics,clickStats}=await import('./storage.mjs');
 try {
 const now=Date.now(),today=dayKey(now),yesterday=previousDay(today);
 const insert=db.prepare('INSERT INTO visitors VALUES(?,?,?)');
 insert.run('same',today,now);insert.run('same',yesterday,now-1000);insert.run('recent',today,now-600000);
 const m=metrics();assert.equal(m.today,2);assert.equal(m.yesterday,1);assert.equal(m.activeNow,1);assert.equal(m.last30Minutes,2);
 assert.equal(db.prepare('SELECT COUNT(*) n FROM visitors').get().n,4);
 db.prepare('INSERT INTO clicks VALUES(?,?,?)').run('profile',today,123);assert.equal(clickStats().today.profile,123);
 assert.equal(dayKey(Date.parse('2026-11-17T20:59:59Z')),'2026-11-17');assert.equal(dayKey(Date.parse('2026-11-17T21:00:00Z')),'2026-11-18');
 for(const [sql,args,index] of [
 ['SELECT COUNT(*) FROM visitors WHERE day=?',[today],'visitors_day'],
 ['SELECT COUNT(DISTINCT id) FROM visitors INDEXED BY visitors_last_seen_id WHERE last_seen>?',[now-300000],'visitors_last_seen_id'],
 ['SELECT MAX(last_seen) FROM visitors',[],'visitors_last_seen_id'],
 ['SELECT profile_id,total FROM clicks WHERE day=?',[today],'clicks_day_profile_total']]) {
 const plan=db.prepare('EXPLAIN QUERY PLAN '+sql).all(...args).map(r=>r.detail).join(';');assert.ok(plan.includes(index),plan);
 }
 } finally {db.close();rmSync(dir,{recursive:true,force:true});}
});
