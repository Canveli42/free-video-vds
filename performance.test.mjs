import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {setupMaintenance,compactHistory,compactProfileMetrics} from './maintenance.mjs';
import {setupTraffic,sourceReport} from './traffic.mjs';
test('bounded compaction preserves daily totals, recent visitors, and is repeat-safe',()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE visitors(id TEXT,day TEXT,last_seen INTEGER,PRIMARY KEY(id,day))');setupTraffic(db);setupMaintenance(db);
 for(let i=0;i<3;i++){db.prepare('INSERT INTO visitors VALUES(?,?,?)').run('v'+i,'2024-01-01',i+100);db.prepare('INSERT INTO traffic_sources VALUES(?,?,?,?)').run('v'+i,'2024-01-01','google',i+100)}
 db.prepare('INSERT INTO visitors VALUES(?,?,?)').run('recent','2026-11-18',999);
 assert.deepEqual(compactHistory(db,'2026-11-18',2),{visitors:2,sources:2});assert.equal(db.prepare('SELECT total FROM visitor_daily_archive').get().total,2);
 assert.deepEqual(compactHistory(db,'2026-11-18',2),{visitors:1,sources:1});assert.equal(db.prepare('SELECT total FROM visitor_daily_archive').get().total,3);assert.equal(db.prepare('SELECT total FROM source_daily_archive').get().total,3);assert.equal(db.prepare('SELECT last_seen FROM visitor_daily_archive').get().last_seen,102);
 assert.deepEqual(compactHistory(db,'2026-11-18'),{visitors:0,sources:0});assert.equal(db.prepare('SELECT id FROM visitors').get().id,'recent');db.close();
});
test('compaction rollback retains detail if archiving fails',()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE visitors(id TEXT,day TEXT,last_seen INTEGER,PRIMARY KEY(id,day))');setupTraffic(db);setupMaintenance(db);db.exec("INSERT INTO visitors VALUES('x','2024-01-01',1); DROP TABLE source_daily_archive; INSERT INTO traffic_sources VALUES('x','2024-01-01','google',1)");assert.throws(()=>compactHistory(db,'2026-11-18'));assert.equal(db.prepare('SELECT COUNT(*) n FROM visitors').get().n,1);assert.equal(db.prepare('SELECT COUNT(*) n FROM visitor_daily_archive').get().n,0);db.close();
});
test('production metrics preserve results and use date/recent indexes',async()=>{
 const dir=mkdtempSync(tmpdir()+'/perf-db-');process.env.DATA_DIR=dir;
 const seedDb=new DatabaseSync(dir+'/site.sqlite');seedDb.exec('CREATE TABLE records(id TEXT PRIMARY KEY,kind TEXT NOT NULL,data TEXT NOT NULL)');seedDb.prepare('INSERT INTO records VALUES(?,?,?)').run('settings','settings',JSON.stringify({title:'Preview',subtitle:'Preview',pageTitle:'Preview',backgroundColor:'#ffffff',textColor:'#111111',frameColor:'#eeeeee',useClick:true,adImage:'',adImageRatio:1,adLink:''}));seedDb.close();
 const {db,metrics,dayKey,previousDay}=await import('./storage.mjs');try{
 const now=Date.now(),today=dayKey(now);for(const [id,day,seen] of [['one',today,now],['two',today,now-600000],['old',previousDay(today),now-86400000]])db.prepare('INSERT INTO visitors VALUES(?,?,?)').run(id,day,seen);
 const m=metrics();assert.equal(m.today,2);assert.equal(m.yesterday,1);assert.equal(m.activeNow,1);assert.equal(m.last30Minutes,2);
 assert.match(JSON.stringify(db.prepare('EXPLAIN QUERY PLAN SELECT COUNT(*) FROM visitors WHERE day=?').all(today)),/visitors_day/);
 assert.match(JSON.stringify(db.prepare('EXPLAIN QUERY PLAN SELECT COUNT(DISTINCT id) FROM visitors INDEXED BY visitors_recent WHERE last_seen>?').all(now-300000)),/visitors_recent/);
 }finally{db.close();rmSync(dir,{recursive:true,force:true})}
});
test('request templates use release-level asset versions',()=>{
 const code=readFileSync('server.mjs','utf8');assert.equal((code.match(/readFileSync\(resolve\('dist\/client.js'\)\)/g)||[]).length,1);assert(code.indexOf('const assetVersions=')<code.indexOf("app.get('/api/gallery'"));assert(code.includes('${assetVersions.js}'));assert(code.includes('${assetVersions.css}'));
});

test('three-day retention keeps today/yesterday and seven-day source reports unchanged across partial compaction',()=>{
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE visitors(id TEXT,day TEXT,last_seen INTEGER,PRIMARY KEY(id,day))');setupTraffic(db);setupMaintenance(db);
 for(const day of ['2026-11-10','2026-11-13','2026-11-15','2026-11-16','2026-11-17','2026-11-18','2026-11-19'])for(let i=0;i<3;i++){
 db.prepare('INSERT INTO visitors VALUES(?,?,?)').run('v'+i,day,100);
 db.prepare('INSERT INTO traffic_sources VALUES(?,?,?,?)').run('v'+i,day,i===0?'google':'direct',100);
 }
 const before=sourceReport(db,'7d','2026-11-19');
 for(let i=0;i<12;i++){compactHistory(db,'2026-11-19',2);assert.deepEqual(sourceReport(db,'7d','2026-11-19'),before)}
 assert.deepEqual(db.prepare('SELECT DISTINCT day FROM visitors ORDER BY day').all().map(r=>r.day),['2026-11-17','2026-11-18','2026-11-19']);
 assert.equal(sourceReport(db,'yesterday','2026-11-19').total,3);assert.equal(sourceReport(db,'today','2026-11-19').total,3);
 assert.equal(db.prepare('SELECT SUM(total) n FROM visitor_daily_archive').get().n,12);db.close();
});

test('profile counters keep 90 days of daily detail and preserve older totals without mixing metrics',()=>{
 const db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE clicks(profile_id TEXT,day TEXT,total INTEGER,PRIMARY KEY(profile_id,day));CREATE TABLE views(profile_id TEXT,day TEXT,total INTEGER,PRIMARY KEY(profile_id,day))');setupMaintenance(db);
 for(const kind of ['clicks','views'])for(const [id,day,num] of [['p1','2026-01-01',3],['p1','2026-02-01',4],['p2','2026-01-01',7],['p1','2026-08-31',8],['p1','2026-11-28',9]])db.prepare('INSERT INTO '+kind+' VALUES(?,?,?)').run(id,day,num*(kind==='views'?2:1));
 const total=kind=>db.prepare('SELECT COALESCE(SUM(total),0) n FROM '+kind).get().n+db.prepare('SELECT COALESCE(SUM(total),0) n FROM profile_metric_archive WHERE kind=?').get(kind).n;
 const before=[total('clicks'),total('views')];
 assert.deepEqual(compactProfileMetrics(db,'2026-11-28',1),{clicks:1,views:1});
 while(compactProfileMetrics(db,'2026-11-28',1).clicks){}
 assert.deepEqual([total('clicks'),total('views')],before);
 assert.deepEqual(db.prepare('SELECT day FROM clicks ORDER BY day').all().map(r=>r.day),['2026-08-31','2026-11-28']);
 assert.equal(db.prepare("SELECT total FROM profile_metric_archive WHERE profile_id='p1' AND kind='clicks'").get().total,7);
 assert.equal(db.prepare("SELECT total FROM profile_metric_archive WHERE profile_id='p1' AND kind='views'").get().total,14);
 assert.deepEqual(compactProfileMetrics(db,'2026-11-28'),{clicks:0,views:0});db.close();
});
test('profile counter compaction rolls back on archive failure',()=>{
 const db=new DatabaseSync(':memory:');db.exec("CREATE TABLE clicks(profile_id TEXT,day TEXT,total INTEGER,PRIMARY KEY(profile_id,day));CREATE TABLE views(profile_id TEXT,day TEXT,total INTEGER,PRIMARY KEY(profile_id,day));INSERT INTO clicks VALUES('p','2026-01-01',3);INSERT INTO views VALUES('p','2026-01-01',4)");setupMaintenance(db);
 db.exec("CREATE TRIGGER archive_fail BEFORE INSERT ON profile_metric_archive WHEN NEW.kind='views' BEGIN SELECT RAISE(ABORT,'failure'); END");
 assert.throws(()=>compactProfileMetrics(db,'2026-11-28'));assert.equal(db.prepare('SELECT total FROM clicks').get().total,3);assert.equal(db.prepare('SELECT total FROM views').get().total,4);assert.equal(db.prepare('SELECT COUNT(*) n FROM profile_metric_archive').get().n,0);db.close();
});
