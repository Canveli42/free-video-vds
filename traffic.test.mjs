import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {setupTraffic,recordSource,sourceReport,classifySource} from './traffic.mjs';
import {setupMaintenance,compactHistory} from './maintenance.mjs';
test('source classification and untrusted inputs',()=>{
 for(const [input,expected] of [[{},'direct'],[null,'direct'],[{referrer:'https://www.google.com/search?q=private'},'google'],[{referrer:'https://google.com.evil.test'},'referral'],[{referrer:'https://l.facebook.com/'},'facebook'],[{referrer:'https://freevideochatlive.com/blog'},'direct'],[{source:'facebook',referrer:'https://google.com'},'facebook'],[{source:'google',medium:'cpc'},'google_ads'],[{googleAd:true},'google_ads'],[{referrer:'javascript:alert(1)'},'direct'],[{source:{}},'direct'],[{source:'newsletter'},'campaign']])assert.equal(classifySource(input),expected);
});
test('paid Facebook is separate from organic or untagged Facebook',()=>{
 for(const [input,expected] of [[{source:'facebook',medium:'paid_social'},'facebook_ads'],[{source:'FB',medium:' CPC '},'facebook_ads'],[{source:'facebook_ads'},'facebook_ads'],[{referrer:'https://l.facebook.com/',medium:'paid_social'},'facebook_ads'],[{source:'facebook',medium:'social'},'facebook'],[{referrer:'https://m.facebook.com/'},'facebook'],[{source:'facebook',medium:'organic'},'facebook'],[{source:'instagram',medium:'paid_social'},'instagram'],[{referrer:'https://example.com/',medium:'paid_social'},'referral'],[{fbclid:true},'direct']])assert.equal(classifySource(input),expected);
 const db=new DatabaseSync(':memory:');setupTraffic(db);
 recordSource(db,'paid','2026-11-16',{source:'facebook',medium:'paid_social'});recordSource(db,'organic','2026-11-16',{source:'facebook',medium:'social'});
 const report=sourceReport(db,'today','2026-11-16');assert.equal(report.total,2);assert.deepEqual(report.rows.map(r=>[r.source,r.label,r.count]),[['facebook','Facebook organik / etiketsiz',1],['facebook_ads','Facebook reklam',1]]);db.close();
});
test('daily first source is immutable, ranges exclude future and old dates',()=>{
 const db=new DatabaseSync(':memory:');setupTraffic(db);
 recordSource(db,'a','2026-11-16',{source:'google'});recordSource(db,'a','2026-11-16',{source:'facebook'});
 recordSource(db,'a','2026-11-15',{source:'facebook'});recordSource(db,'b','2026-11-10',{});recordSource(db,'b','2026-11-09',{});recordSource(db,'b','2026-11-17',{});
 assert.equal(sourceReport(db,'today','2026-11-16').total,1);assert.equal(sourceReport(db,'today','2026-11-16').rows[0].source,'google');
 assert.equal(sourceReport(db,'yesterday','2026-11-16').rows[0].source,'facebook');assert.equal(sourceReport(db,'7d','2026-11-16').total,3);assert.equal(sourceReport(db,'today','2026-10-01').total,0);db.close();
});
test('repeat entries ignore heartbeat retries and retain their daily totals after compaction',()=>{
 const db=new DatabaseSync(':memory:');
 setupMaintenance(db);
 db.exec('CREATE TABLE visitors(id TEXT,day TEXT,last_seen INTEGER)');
 db.prepare('INSERT INTO source_daily_archive(day,source,total) VALUES(?,?,?)').run('2026-11-11','google',4);
 setupTraffic(db);
 const day='2026-11-12',today='2026-11-16';
 recordSource(db,'legacy',day,{source:'google'},1);
 recordSource(db,'a',day,{source:'facebook',medium:'paid_social'},1,'entry-1');
 recordSource(db,'a',day,{},2,'entry-1');
 recordSource(db,'a',day,{},3);
 recordSource(db,'a',day,{},4,'entry-2');
 recordSource(db,'a',day,{},5,'entry-3');
 recordSource(db,'a','2026-11-13',{},6,'entry-4');
 recordSource(db,'b',day,{},7,'entry-5');
 const report=sourceReport(db,'7d',today);
 assert.deepEqual([report.total,report.entries,report.returning,report.repeatEntries],[8,5,1,2]);
 const facebook=report.rows.find(row=>row.source==='facebook_ads');
 assert.deepEqual([facebook.count,facebook.entries,facebook.returning,facebook.repeatEntries],[1,3,1,2]);
 assert.equal(sourceReport(db,'today','2026-11-13').returning,0);
 while(compactHistory(db,today,1).sources>0)assert.deepEqual(sourceReport(db,'7d',today),report);
 assert.equal(db.prepare('SELECT COUNT(*) AS count FROM traffic_entries').get().count,0);
 setupTraffic(db);
 assert.deepEqual(sourceReport(db,'7d',today),report);
 db.close();
});

test('per-entry domains, tags, click matching, retries and daily reset',async()=>{
 const {contactSource,entrySource}=await import('./traffic.mjs');
 const db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE traffic_entries(day TEXT,id TEXT,entry_id TEXT,PRIMARY KEY(day,id,entry_id))');
 setupTraffic(db);setupTraffic(db);
 const day='2026-12-13',e='a'.repeat(36),f='b'.repeat(36);
 const site={referrer:'https://www.erosquares.com/path?q=secret'};
 for(const token of [e,e,f])recordSource(db,'v',day,site,1,token);
 recordSource(db,'v',day,{source:'erosquares_ig'},2,'c'.repeat(36));
 contactSource(db,day,e);contactSource(db,day,e);contactSource(db,day,null);
 const report=sourceReport(db,'today',day);
 assert.equal(report.total,1);
 assert.deepEqual(report.details.map(x=>[x.label,x.visitors,x.entries,x.clicks]),[
  ['erosquares.com',1,2,2],['Etiket · erosquares_ig',1,1,0],['Eşleşmeyen tıklama',0,0,1]]);
 assert.equal(entrySource({referrer:'https://toplist94.tr.gg/?out=77'}),'web:toplist94.tr.gg');
 assert.equal(entrySource({source:'bad@email.com'}),'campaign');
 assert.equal(entrySource({referrer:'https://freevideochatlive.com/'}),'direct');
 assert.equal(entrySource({referrer:'https://127.0.0.1/'}),'referral');
 assert.equal(sourceReport(db,'yesterday',day).details.length,0);
 db.close();
});

function overviewDb(){
 const db=new DatabaseSync(':memory:');
 setupTraffic(db);setupMaintenance(db);
 db.exec('CREATE TABLE visitors(id TEXT,day TEXT,last_seen INTEGER);CREATE TABLE clicks(day TEXT,total INTEGER)');
 db.prepare("UPDATE traffic_meta SET value=? WHERE key='detail_started'").run(Date.parse('2026-12-13T17:06:53Z'));
 return db;
}
test('unified report handles a partial day, repeat clicks and first-source overlap without inflating totals',async()=>{
 const db=overviewDb(),day='2026-12-13';
 const {contactSource}=await import('./traffic.mjs');
 const fb={source:'facebook'},tag={source:'test_1'};
 recordSource(db,'a',day,fb,1);
 recordSource(db,'b',day,fb,2);
 db.exec("INSERT INTO traffic_entries VALUES('2026-12-13','a','old1',NULL),('2026-12-13','b','old2',NULL)");
 const e='a'.repeat(36);
 recordSource(db,'a',day,fb,3,e);
 recordSource(db,'a',day,fb,4,e);
 recordSource(db,'b',day,tag,5,'b'.repeat(36));
 contactSource(db,day,e);contactSource(db,day,e);contactSource(db,day,null);
 db.prepare('INSERT INTO clicks VALUES(?,?)').run(day,7);
 const get=()=>sourceReport(db,'today',day,true);
 const report=get();
 assert.deepEqual([report.total,report.entries,report.repeatEntries,report.returning,report.clicks],[2,4,2,2,7]);
 const row=k=>report.rows.find(r=>r.key===k);
 assert.equal(row('facebook').visitors,2);assert.equal(row('facebook').entries,3);
 assert.equal(row('facebook').clicks,2);assert.equal(row('tag:test_1').visitors,1);
 assert.equal(row('unmatched').clicks,1);assert.equal(row('history').clicks,4);
 assert.equal(report.rows.reduce((s,r)=>s+r.entries,0),report.entries);
 assert.deepEqual(get(),report);
 db.close();
});
test('unified history stays balanced before, during and after partial archiving',()=>{
 const db=overviewDb(),day='2026-12-13';
 db.exec("INSERT INTO source_daily_archive VALUES('2026-12-11','google',7,9,1,2);INSERT INTO clicks VALUES('2026-12-11',4)");
 for(const date of ['2026-12-12',day]){
   recordSource(db,'a',date,{source:'facebook'},1);
   db.prepare("INSERT INTO traffic_entries VALUES(?,'a','legacy',NULL)").run(date);
 }
 recordSource(db,'a',day,{referrer:'https://list.test/page'},3,'new');
 recordSource(db,'b','2026-12-14',{source:'telegram'},Date.now(),'later');
 const yesterday=sourceReport(db,'yesterday',day,true);
 assert.equal(yesterday.rows.length,1);assert.equal(yesterday.rows[0].key,'facebook');
 assert.equal(yesterday.rows[0].clicks,null);
 const check=()=>{
   const week=sourceReport(db,'7d','2026-12-17',true);
   assert.deepEqual([week.total,week.entries,week.clicks],[10,13,4]);
   assert.equal(week.rows.reduce((s,r)=>s+r.entries,0),13);
   assert.equal(week.rows.reduce((s,r)=>s+(r.clicks||0),0),4);
   assert.equal(week.rows.find(r=>r.key==='web:list.test').entries,1);
   assert.equal(week.rows.find(r=>r.key==='google').entries,9);
 };
 check();while(compactHistory(db,'2026-12-17',1).sources>0)check();
 const empty=sourceReport(db,'today','2026-12-17',true);
 assert.equal(empty.rows.length,0);assert.equal(empty.entries,0);
 db.close();
});
test('unified report groups the long tail without dropping its clicks or entries',()=>{
 const db=overviewDb();
 for(let i=0;i<503;i++)recordSource(db,'v'+i,'2026-12-14',{source:'dir'+i},i,'e'+i);
 const report=sourceReport(db,'today','2026-12-14',true);
 assert.equal(report.rows.length,501);assert.equal(report.rows.find(r=>r.key==='overflow').entries,3);
 assert.equal(report.entries,503);assert.equal(report.rows.reduce((s,r)=>s+r.entries,0),503);
 db.close();
});
