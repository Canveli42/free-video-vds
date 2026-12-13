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
