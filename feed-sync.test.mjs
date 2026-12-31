import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {partitionCards} from './lib/card-target.mjs';
import {manageManual} from './manual-models.mjs';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setupPublication,publicationState,identity} from './lib/publication.mjs';
import {feedSettings,parseFeed,readJSON} from './sources/feed-json.mjs';
import {pageReason,parseCards,parseDetail,fetchHtml} from './sources/escortnews.mjs';

const endpoint=new URL('https://catalogue.example.test/feed');
const token='test-only';
const card=i=>({escortId:String(i),detailUrl:new URL('/profile/'+i,endpoint).href,
  name:'Test '+i,phone:'+1202555010'+i,age:28});
const envelope=(...profiles)=>({complete:true,count:profiles.length,profiles});

test('feed activation requires explicit authorisation and rejects unsafe endpoints',async t=>{
  const network=t.mock.method(globalThis,'fetch',()=>{throw Error('unexpected network')});
  delete process.env.SOURCE_HTML_AUTHORIZED;
  assert.equal(await fetchHtml('https://escortnews.eu/'),'');
  assert.equal(feedSettings({}).reason,'unconfigured');
  assert.equal(feedSettings({SOURCE_HTML_AUTHORIZED:'1'}).mode,'html');
  assert.equal(feedSettings({SOURCE_FEED_URL:endpoint.href,SOURCE_HTML_AUTHORIZED:'1'}).reason,'config');
  for(const url of ['http://test.test/feed','https://127.0.0.1/','https://localhost/','https://[::1]/',
    'https://test.test:444/feed','https://user:pwd@test.test/feed','https://test.test/feed?token=x'])
    assert.equal(feedSettings({SOURCE_FEED_URL:url,SOURCE_FEED_TOKEN:token}).reason,'config');
  assert.equal(network.mock.callCount(),0);
});

test('invalid snapshots are refused, malformed details cannot change a profile',()=>{
  const parse=data=>parseFeed(data,endpoint);
  assert.equal(parse(envelope()).reason,'empty');
  assert.equal(parse({...envelope(card(1)),count:2}).reason,'partial');
  assert.equal(parse({...envelope(card(1)),complete:false}).reason,'partial');
  assert.equal(parse(envelope(card(1),card(1))).reason,'format');
  for(const change of [{escortId:'manual-1'},{detailUrl:'https://elsewhere.test/pass'},{approved:true}])
    assert.equal(parse(envelope({...card(1),...change})).reason,'format');
  for(const change of [{age:17},{age:undefined},{age:'20'},{name:'<html>'},{phone:'123'},{phone:'1234567890123456'}])
    assert.equal(parse(envelope({...card(1),...change})).failed,1);
  assert.equal(parse(envelope(card(1))).details.get('1').phone,'12025550101');
  assert.equal(pageReason(200,'<title>Access Denied</title>'),'blocked');
  assert.equal(pageReason(200,'<title>Login Required</title>'),'consent');
  assert.equal(parseCards('<div data-escort-id="1" data-url="/a"></div>').length,1);
  assert.deepEqual(parseCards('<div data-escort-id="1" data-url="/a"></div><div data-escort-id="2" data-url="http://other.test"></div>'),[]);
  const profile='<div class="profileArea" data-phone="+12025550101"><h1>Test</h1>Yaş:</span>';
  assert.equal(parseDetail(profile+'17</div>'),null);
  assert.equal(parseDetail(profile+'28</div>').age,28);
});

test('HTTPS reader refuses redirects, challenges, oversize, malformed body and timeouts',async t=>{
  const replies=[
    [new Response(null,{status:302,headers:{location:'https://elsewhere.test'}}),'http'],
    [new Response('blocked',{headers:{'cf-mitigated':'challenge'}}),'blocked'],
    [new Response('not JSON',{headers:{'content-type':'application/json'}}),'format'],
    [new Response('html'),'format'],
    [new Response('short',{headers:{'content-length':7*1024*1024,'content-type':'application/json'}}),'format'],
    [new Response(new Uint8Array(6*1024*1024+1),{headers:{'content-type':'application/json'}}),'format'],
    [new DOMException('simulated','TimeoutError'),'timeout']
  ];
  let i=0;
  t.mock.method(globalThis,'fetch',()=>{
    const reply=replies[i++][0];
    if(reply instanceof Error)throw reply;
    return reply;
  });
  for(const [,reason] of replies)assert.equal((await readJSON({endpoint,token})).reason,reason);
  assert.equal(i,replies.length);
});

test('sync updates only complete approved-source snapshots and acknowledges only valid automatic events',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'feed-offline-'));
  process.env.DATA_DIR=dir;
  for(const key of ['TELEGRAM_TOKEN','TELEGRAM_CHAT','SOURCE_FEED_URL','SOURCE_FEED_TOKEN','SOURCE_HTML_AUTHORIZED'])
    delete process.env[key];
  const seed=new DatabaseSync(join(dir,'site.sqlite'));
  seed.exec("CREATE TABLE records(id TEXT PRIMARY KEY,kind TEXT NOT NULL,data TEXT NOT NULL);INSERT INTO records VALUES('settings','settings','{}')");
  seed.close();
  const {db}=await import('./sources/db.mjs');
  t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true})});
  setupPublication(db);
  const {logEvent,sourceWrite,purgeSourceEvents}=await import('./sources/events.mjs');
  const {run}=await import('./sources/sync.mjs');
  const get=k=>db.prepare('SELECT value FROM source_config WHERE key=?').get(k)?.value;
  const set=(k,v)=>db.prepare('INSERT OR REPLACE INTO source_config VALUES (?,?)').run(k,String(v));
  const queued=()=>db.prepare('SELECT * FROM source_notification_queue ORDER BY id').all();
  const records=()=>db.prepare("SELECT * FROM records WHERE kind='profile' ORDER BY id").all();
  const profiles=()=>db.prepare('SELECT * FROM source_profiles ORDER BY escort_id').all();
  const read=id=>JSON.parse(records().find(r=>r.id===id).data);
  const requests=[];
  let response=()=>Response.json(envelope(card(1),card(2)));
  t.mock.method(globalThis,'fetch',(url,options)=>{
    requests.push({url,options,locked:db.isTransaction});
    return response();
  });
  set('last_success',7);
  set('last_run',Date.now()+':0');
  set('last_status',403);
  set('listing_fails',4);
  // Smoke-test the exact Node entrypoint with an empty service environment.
  // No provider, credentials or Telegram settings can reach the subprocess.
  const cli=spawnSync(process.execPath,['sources/sync.mjs'],{
    cwd:new URL('.',import.meta.url),env:{DATA_DIR:dir},encoding:'utf8',timeout:15000
  });
  assert.equal(cli.status,0,cli.stderr);
  assert.equal(get('last_failure_reason'),'unconfigured');
  assert.equal(get('last_status'),'403');
  assert.equal(get('listing_fails'),'4');
  assert.equal(get('last_success'),'7');
  process.env.SOURCE_HTML_AUTHORIZED='1';
  // Neither an old 403 nor a new 403 without Retry-After skips a timer tick.
  const originalResponse=response;
  response=()=>new Response(null,{status:403});
  set('listing_fails',37);
  await run();
  assert.equal(requests.length,1);
  assert.equal(get('last_failure_reason'),'blocked');
  assert.equal(get('next_retry_at'),'0');
  await run();
  assert.equal(requests.length,2);
  assert.equal(get('next_retry_at'),'0');
  assert.equal(get('last_success'),'7');
  requests.length=0;
  response=originalResponse;
  delete process.env.SOURCE_HTML_AUTHORIZED;
  process.env.SOURCE_FEED_URL=endpoint.href;
  process.env.SOURCE_FEED_TOKEN=token;
  db.exec("INSERT INTO photo_pool(file,width,height,added_at) VALUES('a.jpg',1,1,0),('b.jpg',1,1,0)");
  await run();
  assert.equal(requests.length,1);
  assert.equal(requests[0].url,endpoint.href);
  assert.equal(requests[0].options.headers.Authorization,'Bearer '+token);
  assert.equal(requests[0].options.redirect,'manual');
  assert.ok(requests[0].options.signal instanceof AbortSignal);
  assert.equal(get('last_failure_reason'),'');
  assert.equal(get('last_success_count'),'2');
  assert.equal(get('last_success'),get('last_listing'));
  assert.equal(get('listing_fails'),'0');
  assert.equal(records().length,2);
  assert.equal(publicationState(db).allowed(read('src1')),true);
  assert.equal(queued().length,2);
  assert.ok(!existsSync(join(dir,'.source-sync-lock')));
  const saved=records(),before=profiles(),stamp=get('last_success');
  set('last_listing',1);
  const changed={...card(1),phone:'+12025550109'};
  response=()=>Response.json(envelope(changed,{...card(2),phone:null}));
  await run();
  assert.equal(get('last_failure_reason'),'detail');
  assert.equal(get('last_detail_failures'),'1');
  assert.equal(get('last_listing_count'),'2');
  assert.notEqual(get('last_listing'),'1');
  assert.equal(get('last_success'),stamp);
  assert.deepEqual(profiles(),before);
  assert.deepEqual(records(),saved);
  set('next_retry_at',0);
  response=()=>Response.json(envelope(card(1)));
  await run();
  assert.equal(get('last_failure_reason'),'partial');
  assert.deepEqual(profiles(),before);
  set('next_retry_at',0);
  const deniedAt=Date.now();
  response=()=>new Response(null,{status:403,headers:{'Retry-After':'172800'}});
  await run();
  const count=requests.length;
  assert.equal(get('last_failure_reason'),'blocked');
  assert.equal(get('last_status'),'403');
  assert.ok(Number(get('next_retry_at'))>=deniedAt+172800000);
  await run();
  assert.equal(requests.length,count);
  assert.equal(get('last_success'),stamp);
  assert.deepEqual(records(),saved);
  assert.deepEqual(profiles(),before);

  set('next_retry_at',0);
  db.prepare("INSERT INTO publication_grants VALUES('src1',?,1,1,'fixture')").run(identity(read('src1')));
  response=()=>{
    db.exec("UPDATE source_profiles SET locked=1 WHERE escort_id='2'");
    return Response.json(envelope(changed,{...card(2),name:'Changed'}));
  };
  await run();
  assert.equal(get('last_failure_reason'),'');
  assert.equal(read('src2').title,'Test 2');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM publication_grants').get().n,0);
  assert.ok(publicationState(db).allowed(read('src1')));
  assert.ok(!publicationState(db).allowed(read('src2')));
  assert.ok(read('src1').link.endsWith('12025550109'));
  const recent=db.prepare("SELECT detail FROM source_changes WHERE kind='phone'").get();
  assert.doesNotMatch(recent.detail,/\d/);
  assert.doesNotMatch(queued().find(q=>q.kind==='phone').detail,/\d/);

  const events=queued();
  assert.throws(()=>sourceWrite(()=>{
    logEvent('2','phone','Test','12025550101 -> 12025550109');
    throw Error('rollback');
  }),/rollback/);
  assert.deepEqual(queued(),events);
  db.exec("UPDATE source_changes SET detail='12025550101 -> 12025550109' WHERE kind='phone';"+
    "UPDATE source_notification_queue SET detail='12025550101 -> 12025550109' WHERE kind='phone';"+
    "UPDATE source_changes SET created_at=0 WHERE kind='new';"+
    "INSERT INTO source_notification_queue VALUES(500,'name','orphan',null)");
  logEvent('manual-1','name','Manual',null);
  logEvent('manual:1','swap','Manual',null);
  purgeSourceEvents();
  assert.equal(queued().length,1);
  assert.doesNotMatch(JSON.stringify(queued()),/1202555010/);
  assert.doesNotMatch(db.prepare("SELECT detail FROM source_changes WHERE kind='phone'").get().detail,/\d/);
  delete process.env.SOURCE_FEED_URL;
  delete process.env.SOURCE_FEED_TOKEN;
  process.env.TELEGRAM_TOKEN='mock-token';
  process.env.TELEGRAM_CHAT='mock-chat';
  // No calls (even notifications) when no reader is configured.
  const beforeDisabled=requests.length;
  await run();
  assert.equal(requests.length,beforeDisabled);
  assert.equal(queued().length,1);
  process.env.SOURCE_FEED_URL=endpoint.href;
  process.env.SOURCE_FEED_TOKEN='unit-test';
  set('retry_mode','json');
  set('next_retry_at',Date.now()+60000);
  response=()=>Response.json({ok:false});
  await run();
  assert.equal(queued().length,1);
  assert.doesNotMatch(requests.at(-1).options.body,/orphan|Manual|1202555010/);
  response=()=>Response.json({ok:true,result:{message_id:1}});
  await run();
  assert.equal(queued().length,0);
  logEvent('2','new','Test',null);
  db.exec('DELETE FROM source_changes');
  assert.equal(queued().length,0);
  // A second invocation cannot enter while the previous process owns the
  // lock. Fail the final success write to exercise the entire rollback path.
  set('next_retry_at',0);
  delete process.env.TELEGRAM_TOKEN;
  delete process.env.TELEGRAM_CHAT;
  process.env.SOURCE_FEED_URL=endpoint.href;
  process.env.SOURCE_FEED_TOKEN=token;
  const recordsBefore=records(),profilesBefore=profiles(),successBefore=get('last_success');
  const previousExit=process.exitCode;
  const start=requests.length;
  response=async()=>{
    if(requests.length===start+1)await run();
    return Response.json(envelope(card(1),card(2)));
  };
  db.exec("CREATE TRIGGER fail_commit BEFORE INSERT ON source_config WHEN NEW.key='last_success' BEGIN SELECT RAISE(ABORT,'simulated'); END");
  try {
    await run();
    assert.equal(process.exitCode,1);
  } finally {process.exitCode=previousExit}
  assert.equal(requests.length,start+1);
  assert.equal(get('last_failure_reason'),'exception');
  assert.equal(get('last_success'),successBefore);
  assert.deepEqual(records(),recordsBefore);
  assert.deepEqual(profiles(),profilesBefore);
  assert.equal(queued().length,0);
  assert.ok(!existsSync(join(dir,'.source-sync-lock')));
  db.exec('DROP TRIGGER fail_commit; DROP TRIGGER revoke_changed');
  set('next_retry_at',0);
  await run();
  assert.equal(requests.length,start+1);
  assert.equal(get('last_failure_reason'),'config');
  assert.ok(requests.every(r=>!r.locked));
});

test('distinct IDs can share a target without reopening any locked card',()=>{
 const db=new DatabaseSync(':memory:');
 db.exec("CREATE TABLE records(id TEXT PRIMARY KEY,kind TEXT,data TEXT);CREATE TABLE source_profiles(profile_id TEXT,source TEXT,locked INTEGER,auto_hidden INTEGER,phone TEXT);CREATE TABLE photo_pool(file TEXT,in_use INTEGER,profile_id TEXT);CREATE TABLE source_config(key TEXT,value TEXT);CREATE TABLE clicks(profile_id TEXT,total INTEGER,day TEXT)");
 setupPublication(db);
 const make=(id,locked)=>{const p={_id:id,age:31,title:id,photo:'/images/pool/t/'+id+'.jpg',link:'https://wa.me/12025550101',visible:true,actionType:'whatsapp'};db.prepare("INSERT INTO records VALUES(?,'profile',?)").run(id,JSON.stringify(p));db.prepare("INSERT INTO source_profiles VALUES(?,'escortnews',?,0,'12025550101')").run(id,locked);return p;};
 const first=make('src1',0),second=make('src2',0),off=make('src3',1);
 const rows=[first,second,off],active=()=>partitionCards(rows.filter(publicationState(db).allowed)).cards.map(p=>p._id);
 assert.deepEqual(active(),['src1','src2']);
 assert.deepEqual(partitionCards([first,{...second,visible:false}]).cards,[first]);
 assert.deepEqual(partitionCards([first,{...second,link:'https://api.whatsapp.com/send?phone=12025550101'}]).cards.length,2);
 assert.equal(publicationState(db).allowed({...first,age:17}),false);
 db.exec("INSERT INTO publication_grants VALUES('src1','denied',0,1,'test')");
 assert.deepEqual(active(),['src2']);
 const req={action:'manualCreate',title:'Another listing',link:first.link,consent:true};
 assert.equal(manageManual(db,req,x=>x).status,200);
 assert.equal(manageManual(db,{...req,title:'Third listing'},x=>x).status,200);
 assert.equal(manageManual(db,req,x=>x).status,409);
 db.close();
});