import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {setupTraffic,recordSource,contactSource,sourceReport} from './traffic.mjs';
import {campaignStats,saveCampaignSpend} from './campaign-stats.mjs';

const day='2026-12-14',today='2026-12-15';
function fresh(){
 const db=new DatabaseSync(':memory:');
 setupTraffic(db);
 db.prepare('UPDATE campaign_status SET started=?').run(Date.parse('2026-12-13T20:40:00Z'));
 setupTraffic(db);
 return db;
}

test('Damla entry and contact attribution are independent from untagged and paid Facebook',()=>{
 const db=fresh();
 const msg={source:'messenger_damla',referrer:'https://l.facebook.com'};
 const fb={source:'facebook',medium:'paid_social'};
 const a='a'.repeat(36),b='b'.repeat(36),c='c'.repeat(36),d='d'.repeat(36);
 recordSource(db,'one',day,fb,1,a,'TR');
 recordSource(db,'one',day,msg,2,b,'IQ');
 recordSource(db,'one',day,msg,3,b,'IQ');
 recordSource(db,'one',day,msg,4,c,'TR');
 recordSource(db,'two',day,{referrer:'https://facebook.com'},5,d,'TR');
 recordSource(db,'two',day,msg,6);
 contactSource(db,day,b);contactSource(db,day,c);contactSource(db,day,d);contactSource(db,day,null);
 const report=sourceReport(db,'yesterday',today);
 assert.equal(report.total,2);
 assert.equal(report.entries,4);
 // The source report uses the channel name. The dedicated campaign panel adds Damla.
 assert.deepEqual(report.details.find(r=>r.key==='messenger'),{key:'messenger',label:'Messenger',visitors:1,entries:2,clicks:2});
 assert.equal(saveCampaignSpend(db,{day,kurus:12345,conversations:4},today),true);
 const row=campaignStats(db,day,day,today).days[0];
 assert.equal(row.cost,123.45);assert.equal(row.ratio,25);assert.equal(row.partial,false);
 assert.deepEqual(row.messenger,{day,visitors:1,entries:2,clickers:1,clicks:2,countries:[{code:'IQ',visitors:1,clickers:1}]});
 assert.deepEqual(row.site,{day,visitors:2,entries:4,clickers:2,clicks:3,countries:[{code:'TR',visitors:2,clickers:2}]});
 db.close();
});

test('spend uses Istanbul days, rejects unmatched dates or bad numbers, and never invents results',()=>{
 const db=fresh();
 const input={day,kurus:0,conversations:0};
 const report=()=>campaignStats(db,'2026-12-09',today,today).days;
 assert.deepEqual(report().map(r=>r.day),[today,day,'2026-12-13']);
 assert.ok(report().every(r=>r.cost===null&&r.ratio===null&&r.meta===null));
 for(const item of [{day:'2026-12-12'},{day:'2026-12-16'},{day:'2026-12-99'},{kurus:-1},{kurus:1.2},{conversations:'1'},{conversations:Infinity}]){
   assert.equal(saveCampaignSpend(db,{...input,...item},today),false);
 }
 assert.equal(saveCampaignSpend(db,input,today),true);
 assert.equal(report()[1].ratio,null);
 assert.equal(saveCampaignSpend(db,{...input,kurus:300,conversations:5},today),true);
 assert.equal(report()[1].cost,null);
 assert.equal(report()[1].ratio,0);
 assert.equal(report()[1].meta.kurus,300);
 assert.equal(report()[0].meta,null);
 db.close();
});
