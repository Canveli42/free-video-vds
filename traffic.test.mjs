import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {setupTraffic,recordSource,sourceReport,classifySource} from './traffic.mjs';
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
