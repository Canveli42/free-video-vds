import {setupPublication,permissionRows,reviewPublication} from './lib/publication.mjs';
import {HOME_NAMES} from './lib/home-display-names.mjs';
import {createHash} from 'node:crypto';
import {test} from 'node:test';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {mkdtempSync,rmSync,readdirSync} from 'node:fs';import {tmpdir} from 'node:os';import {DatabaseSync} from 'node:sqlite';import {request} from 'node:http';import sharp from 'sharp';
const base='http://127.0.0.1:3198', origin='https://freevideochatlive.com';
// The production proxy passes a canonical Host. Connect only to loopback,
// never follow outgoing redirects, and let Request encode multipart bodies.
async function fetch(url, options={}) {
 const req=new Request(url,options);
 assert.equal(new URL(req.url).origin,base);
 const body=req.body ? Buffer.from(await req.arrayBuffer()) : undefined;
 const headers={host:new URL(origin).host,...Object.fromEntries(req.headers)};
 if(body)headers['content-length']=body.length;
 return new Promise((resolve,reject)=>{
   const client=request(req.url,{method:req.method,headers,signal:AbortSignal.timeout(5000)},response=>{
     const chunks=[];
     response.on('data',chunk=>chunks.push(chunk));
     response.on('error',reject);
     response.on('end',()=>{
       const empty=req.method==='HEAD'||[204,304].includes(response.statusCode);
       resolve(new Response(empty ? null : Buffer.concat(chunks),{status:response.statusCode,headers:response.headers}));
     });
   });
   client.on('error',reject);
   client.end(body);
 });
}
test('server serves pages, protects panel metrics and deduplicates identical uploads',{timeout:20000},async()=>{
 const dir=mkdtempSync(tmpdir()+'/site-perf-');const seedDb=new DatabaseSync(dir+'/site.sqlite');seedDb.exec('CREATE TABLE records(id TEXT PRIMARY KEY,kind TEXT NOT NULL,data TEXT NOT NULL)');seedDb.prepare('INSERT INTO records VALUES(?,?,?)').run('settings','settings',JSON.stringify({title:'Preview',subtitle:'Preview',pageTitle:'Preview',backgroundColor:'#ffffff',textColor:'#111111',frameColor:'#eeeeee',useClick:true,adImage:'',adImageRatio:1,adLink:''}));seedDb.prepare('INSERT INTO records VALUES(?,?,?)').run('private-test-profile','profile',JSON.stringify({_id:'private-test-profile',title:'PRIVATE_PANEL_NAME_TEST',name:'PRIVATE_GENERATED_NAME_TEST',label:'PRIVATE_LABEL_TEST',age:23,slug:'private-test-profile',anon:true,region:'karachi',photo:'/images/test-private.webp',link:'https://example.com/',order:0,visible:true,actionType:'click'}));
 const insertProfile=seedDb.prepare('INSERT INTO records VALUES(?,?,?)');
 for(const [i,phone] of ['12025550101','12025550102'].entries()){
   const id='whatsapp-test-'+i;
   insertProfile.run(id,'profile',JSON.stringify({_id:id,title:i===0?'Narin':'Mira',slug:id,anon:true,region:'karachi',photo:i===0?'/images/test-profile.webp':'/images/test-mira.webp',link:'https://wa.me/'+phone,order:i+1,visible:true,actionType:'whatsapp'}));
 }
 setupPublication(seedDb);
 for(const p of permissionRows(seedDb))assert.equal(reviewPublication(seedDb,{...p,confirmed:true,approve:true},'test'),200);
 seedDb.close();
 const cookie='__Host-gate='+crypto.randomUUID();
 const child=spawn(process.execPath,['--import','./tests/performance-gate.mjs','server.mjs'],{
   env:{SystemRoot:process.env.SystemRoot,NODE_ENV:'test',DATA_DIR:dir,HOST:'127.0.0.1',PORT:'3198',PUBLIC_ORIGIN:origin,TEST_GATE_COOKIE:cookie},
   windowsHide:true,stdio:['ignore','pipe','pipe']
 });let errors='';child.stderr.on('data',b=>errors+=b);let db;
 try{
 // Contact this port only after our own child has successfully bound it.
 let startup='';
 child.stdout.on('data',chunk=>startup+=chunk);
 for(let i=0;i<100&&!startup.includes(base);i++){
   if(child.exitCode!==null||child.signalCode!==null)break;
   await new Promise(r=>setTimeout(r,50));
 }
 assert(startup.includes(base),errors||'Local test server did not start');
 assert.equal((await fetch(base+'/api/gallery')).status,200);
 assert.equal((await fetch(base+'/casper',{headers:{host:new URL(base).host,cookie}})).status,403);
 const login=await fetch(base+'/casper');
 assert.equal(login.status,302);
 assert.equal(login.headers.get('location'),'/_auth/');
 assert.equal((await fetch(base+'/casper',{headers:{cookie:'__Host-gate=unavailable'}})).status,503);
 assert.equal((await fetch(base+'/assets/admin-client.js')).status,401);
 assert.equal((await fetch(base+'/assets/admin-client.js',{headers:{cookie}})).status,200);
 for(const path of ['/','/blog/','/casper','/sitemap.xml']){const r=await fetch(base+path,path==='/casper'?{headers:{cookie}}:{});assert.equal(r.status,200,path);if(path==='/'){const html=await r.text();assert.match(html,/client\.js\?v=[a-f0-9]{12}/);assert.match(html,/style\.css\?v=[a-f0-9]{12}/)}}
 const blog=await fetch(base+'/blog/');assert.match(await blog.text(),/href="\/blog\/mic-echo\/"/);
 const article=await fetch(base+'/blog/mic-echo/');assert.equal(article.status,200);assert.match(await article.text(),/freevideo-call-480\.webp/);
 for(const code of ['en','tr']){const localized=await fetch(base+'/blog/'+code+'/');assert.equal(localized.status,200);assert.match(await localized.text(),new RegExp('<html lang="'+code+'" dir="ltr"'))}const old=await fetch(base+'/blog/bn/',{redirect:'manual'});assert.equal(old.status,301);assert.equal(old.headers.get('location'),'/blog/');
 const sitemap=await(await fetch(base+'/sitemap.xml')).text();assert(sitemap.includes('/blog/en/'));assert(sitemap.includes('/blog/tr/'));assert(sitemap.includes('/en/bolge/karachi/'));assert(sitemap.includes('/tr/bolge/karachi/'));assert(!sitemap.includes('/blog/bn/'));
 assert.equal((await fetch(base+'/blog/profile-se-raabta-safety-guide/')).status,404);
 assert.equal((await fetch(base+'/bn/video-chat/bd/')).status,404);assert.equal((await fetch(base+'/ur/bolge/dhaka/')).status,404);
 for(const path of ['/tr','/tr/','/ur','/ur/']){
   const redirect=await fetch(base+path+'?utm_source=facebook',{redirect:'manual'});
   assert.equal(redirect.status,301,path);
   assert.equal(redirect.headers.get('location'),'/?utm_source=facebook');
 }
 for(const path of ['/mira','/mira/','/en']){
   const query='?utm_source=facebook&safe=1&fbclid=test_123&note=a%20b';
   const redirect=await fetch(base+path+query,{redirect:'manual',headers:{'user-agent':'facebookexternalhit/1.1'}});
   assert.equal(redirect.status,301,path);
   assert.equal(redirect.headers.get('location'),'/en/'+query);
   assert.equal(redirect.headers.get('x-cloak'),null);
 }
 const englishHome=await fetch(base+'/en/?utm_source=facebook',{redirect:'manual'});
 assert.equal(englishHome.status,200);
 assert.match(await englishHome.text(),/<html lang="en" dir="ltr"/);
 for(const [headers, expectedLanguage] of [
   [{'accept-language':'tr-TR','cf-ipcountry':'DE','cookie':'fv_language=en'}, 'tr'],
   [{'accept-language':'en-US','cf-ipcountry':'TR'}, 'tr'],
   [{'accept-language':'ur-PK'}, 'en'],
   [{'accept-language':'en-US'}, 'en'],
 ]){
   const homepage=await fetch(base+'/?utm_source=facebook',{headers,redirect:'manual'});
   assert.equal(homepage.status,200);
   const html=await homepage.text();
   assert.match(html,new RegExp(`<html lang="${expectedLanguage}" dir="ltr"`));
   assert.doesNotMatch(html,/<h1[^>]*>Chat on WhatsApp|class="hero-subtitle"|<h2[^>]*>Chat profiles/i);
   assert.match(html,/<script id="meta-pixel-head">[\s\S]*?<\/script><\/head>/);
   assert.match(html,/chat-profile-grid/);
   assert.doesNotMatch(html,/hreflang=|public-language-menu/);
 }
 assert(!sitemap.includes(origin+'/tr/</loc>'));
 assert(!sitemap.includes(origin+'/en/</loc>'));
 for(const lang of ['en','tr']){for(const path of ['/bolge/karachi/','/video-chat/pk/','/video-chat/free/']){const response=await fetch(base+'/'+lang+path,{redirect:'manual'});assert.equal(response.status,200);assert.match(await response.text(),new RegExp('<html lang="'+lang+'" dir="ltr"'));}}
 for(const [lang,path] of [['en','prepare-for-a-video-chat'],['tr','windows-11-ekran-kaydi']]){const restored=await fetch(base+'/blog/'+lang+'/'+path+'/');assert.equal(restored.status,200);assert.match(await restored.text(),new RegExp('<html lang="'+lang+'" dir="ltr"'));}
 const missing=await fetch(base+'/tr/missing-page/');assert.equal(missing.status,404);assert.match(await missing.text(),/Sayfa bulunamadı/);
 const publicData=await(await fetch(base+'/api/gallery')).json();const pp=publicData.profiles.find(p=>p._id==='private-test-profile');assert(pp);assert.notEqual(pp.title,'PRIVATE_PANEL_NAME_TEST');assert(!('name' in pp));assert(!('age' in pp));assert(!('label' in pp));assert(!JSON.stringify(publicData).includes('PRIVATE_PANEL_NAME_TEST'));
 const profileResponse=await fetch(base+'/p/private-test-profile',{redirect:'manual'});assert.equal(profileResponse.status,302);assert.equal(profileResponse.headers.get('location'),'https://example.com/');
 const post=(path,body,cookie='')=>fetch(base+path,{method:'POST',headers:{origin,'content-type':'application/json',cookie},body:JSON.stringify(body)});
 assert.equal((await post('/api/casper/manage',{action:'trafficSources'})).status,401);
 assert.equal((await post('/api/casper/manage',{action:'health'})).status,401);
 const visit={visitorId:'11111111-1111-4111-8111-111111111111',acquisition:{source:'google'}};assert.equal((await post('/api/visitor',visit)).status,200);await post('/api/visitor',{...visit,acquisition:{source:'facebook'}});
 db=new DatabaseSync(dir+'/site.sqlite');
 // Even a valid legacy session must not replace the external SSO check.
 const legacy='a'.repeat(64);
 db.prepare('INSERT INTO sessions VALUES(?,?)').run(createHash('sha256').update(legacy).digest('hex'),Date.now()+60000);
 assert.equal((await post('/api/casper/manage',{action:'health'},'cas_admin='+legacy)).status,401);
 assert.equal((await post('/api/casper/login',{},cookie)).status,410);
 const homeData=await(await fetch(base+'/api/gallery?view=home')).json();
 const publicHomeProfile=homeData.profiles.find(p=>p._id==='private-test-profile');
 assert(HOME_NAMES.includes(publicHomeProfile.title));
 assert.equal(new Set(homeData.profiles.map(p=>p.title)).size,homeData.profiles.length);
 assert(!JSON.stringify(homeData).includes('PRIVATE_PANEL_NAME_TEST'));
 assert(!('name' in publicHomeProfile));
 assert(!('label' in publicHomeProfile));
 assert(!('age' in publicHomeProfile));
 assert(homeData.profiles.every(p=>!('link' in p)&&p.hasContact&&p.reportToken.length===64));
 assert.equal((await post('/api/support',{profileId:publicHomeProfile._id,reason:'permission',reportToken:'wrong',message:''})).status,409);
 const homepage = await (await fetch(base+'/')).text();
 for (const card of homeData.profiles) {
   assert(homepage.includes('<h3 dir="auto">'+card.title+'</h3>'));
   if (card.photo) {
     assert(homepage.includes('alt="'+card.title+'"'));
     if(card.actionType==='whatsapp') assert(homepage.includes('aria-label="'+card.title+' — Message on WhatsApp"'));
     else assert(!homepage.includes('href="/api/profile-contact/'+card._id+'"'));
   }
 }
 assert(!homepage.includes('PRIVATE_PANEL_NAME_TEST'));
 assert.doesNotMatch(homepage,/Hi, I(?:&#x27;|')m Mira\. WhatsApp is easier for me — no sign-up, no app, no fee\./);
 assert.match(homepage,/<meta property="og:image" content="[^"]*\/images\/test-mira\.webp">/);
 const previewName=homeData.profiles.find(p=>p._id==='whatsapp-test-1').title;
 assert(homepage.includes('<meta property="og:image:alt" content="'+previewName+'">'));
 assert.doesNotMatch(homepage,/id="meta-pixel-head"/);
 assert.match(homepage,/Message on WhatsApp/);
 assert.doesNotMatch(homepage,/class="chat-profile-action[^"]*"[^>]*href="https:\/\/example\.com\//);
 assert.equal((homepage.match(/class="chat-profile-card"/g)||[]).length,3);
 for(const [i,phone] of ['12025550101','12025550102'].entries()){
   const id='whatsapp-test-'+i, path='/api/profile-contact/'+id;
   assert(homepage.includes('href="'+path+'"'));
   await fetch(base+path,{method:'HEAD',redirect:'manual'});
   await fetch(base+path,{headers:{'sec-purpose':'prefetch'},redirect:'manual'});
   const open=await fetch(base+path,{redirect:'manual'});
   assert.equal(open.status,302);
   assert.equal(open.headers.get('location'),'https://wa.me/'+phone);
   assert.equal(db.prepare('SELECT total FROM clicks WHERE profile_id=?').get(id).total,1);
   const stats=await (await post('/api/casper/manage',{action:'clickStats'},cookie)).json();
   assert.equal(stats.today[id],1);
   const gesture = base+path+'?open='+crypto.randomUUID();
   await Promise.all([fetch(gesture,{redirect:'manual'}),fetch(gesture,{redirect:'manual'})]);
   const repeat = await fetch(base+path+'?open='+crypto.randomUUID(),{redirect:'manual'});
   assert.equal(repeat.headers.get('location'),'https://wa.me/'+phone);
   const after = await (await post('/api/casper/manage',{action:'clickStats'},cookie)).json();
   assert.equal(after.today[id],3);
 }
 assert.doesNotMatch(homepage,/chat-profile-report|offline-label/);
 assert.match(homepage,/href="\/legal\/terms\.html"/);
 assert.doesNotMatch(homepage,/href="[^"]*\/(?:blog|bolge|video-chat)\//);
 for (const lang of ['ur','en','tr']) {
   const help = await fetch(base+'/'+lang+'/help/?profile=private-test-profile');
   assert.equal(help.status,200);
   const helpHtml = await help.text();
   assert.match(helpHtml,/<section id="contact">/);
   assert(!helpHtml.includes('PRIVATE_PANEL_NAME_TEST'));
 }
 assert.equal((await post('/api/support',{profileId:'missing-id',reason:'accuracy',message:''})).status,404);
 assert.equal((await post('/api/support',{reason:'contact',message:' '})).status,400);
 assert.equal((await post('/api/support',{profileId:'private-test-profile',reason:'contact',message:'Wrong reason'})).status,400);
 assert.equal((await post('/api/support',{profileId:'private-test-profile',reason:'permission',message:'Please review this profile.'})).status,201);
 assert.equal((await post('/api/casper/manage',{action:'supportInbox'})).status,401);
 const inbox = await (await post('/api/casper/manage',{action:'supportInbox'},cookie)).json();
 assert.equal(inbox.messages.length,1);
 assert.equal(inbox.messages[0].profileName,publicHomeProfile.title);
 assert.equal(inbox.messages[0].reason,'permission');
 assert.equal((await post('/api/casper/manage',{action:'supportReviewed',id:inbox.messages[0].id},cookie)).status,200);
 assert.deepEqual((await (await post('/api/casper/manage',{action:'supportInbox'},cookie)).json()).messages,[]);
 for(let i=0;i<7;i++) assert.equal((await post('/api/support',{reason:'contact',message:'Contact test'})).status,201);
 assert.equal((await post('/api/support',{reason:'contact',message:'Contact test'})).status,429);
 const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 db.prepare('INSERT INTO clicks(profile_id,day,total) VALUES(?,?,?)').run('test-counter',day,3);
 db.prepare('INSERT INTO views(profile_id,day,total) VALUES(?,?,?)').run('test-counter',day,8);
 assert.equal(db.prepare('SELECT COUNT(*) n FROM public_aliases').get().n,80);
 const alias=db.prepare('SELECT alias FROM public_aliases WHERE profile_id=?').get('private-test-profile').alias;assert.equal(alias,pp.title);
 const adminHtml=await(await fetch(base+'/casper',{headers:{cookie}})).text();assert(adminHtml.includes('PRIVATE_PANEL_NAME_TEST'));assert(adminHtml.includes('Sunucu ve otomatik bakım'));
 const realNameRow='<small class="profile-tab-title">PRIVATE_PANEL_NAME_TEST</small>';
 const siteNameRow=name=>'<small class="profile-tab-home-name"><bdi>'+name+'</bdi></small>';
 assert(adminHtml.includes(realNameRow+siteNameRow(publicHomeProfile.title)));
 const panelNames=async()=> (await (await post('/api/casper/manage',{action:'clickStats'},cookie)).json()).homeNames;
 assert.deepEqual(await panelNames(),Object.fromEntries(homeData.profiles.map(p=>[p._id,p.title])));
 const nextName=HOME_NAMES.find(name=>!homeData.profiles.some(p=>p.title===name));
 db.prepare('UPDATE home_display_names SET name=? WHERE profile_id=?').run(nextName,pp._id);
 assert.equal((await panelNames())[pp._id],nextName);
 assert.equal((await (await fetch(base+'/api/gallery?view=home')).json()).profiles.find(p=>p._id===pp._id).title,nextName);
 const health=await(await post('/api/casper/manage',{action:'health'},cookie)).json();assert.equal(health.dbOk,true);assert.equal(health.backup.retentionDays,5);
 const added=await(await post('/api/casper/manage',{action:'add',actionType:'click'},cookie)).json();
 assert.equal(added.ok,true);
 assert(!(added.id in await panelNames()));
 const publish=await post('/api/casper/manage',{action:'save',id:added.id,title:'Test profil',photo:'/images/test-private.webp',link:'https://example.org/',order:1,visible:true,actionType:'click'},cookie);
 assert.equal(publish.status,200);
 const manage=async data=>post('/api/casper/manage',data,cookie);
 const checkContact=async()=>fetch(base+'/api/profile-contact/'+added.id,{redirect:'manual'});
 const insertDetached=db.prepare("INSERT INTO source_profiles(escort_id,name,detail_url,locked,auto_hidden,first_seen,last_seen,missing_since) VALUES(?,?,'https://example.test/',1,1,1,2,3)");
 insertDetached.run('test-a','A');insertDetached.run('test-b','B');
 const detached=async()=> (await (await manage({action:'clickStats'})).json()).detachedLocks;
 const oldLock=(await detached()).find(row=>row.escortId==='test-a');
 const remove={action:'deleteDetached',escortId:oldLock.escortId,version:oldLock.version,confirmed:true};
 assert.equal((await post('/api/casper/manage',remove)).status,401);
 assert.equal((await manage({...remove,confirmed:false})).status,400);
 assert.equal((await manage({...remove,escortId:'test-b'})).status,409);
 db.exec("UPDATE source_profiles SET locked=0 WHERE escort_id='test-a'");
 assert.equal((await manage(remove)).status,409);
 db.exec("UPDATE source_profiles SET locked=1,profile_id='current' WHERE escort_id='test-a'");
 assert.equal((await manage(remove)).status,409);
 db.exec("UPDATE source_profiles SET profile_id=NULL,last_seen=4 WHERE escort_id='test-a'");
 assert.equal((await manage(remove)).status,409);
 remove.version=(await detached()).find(row=>row.escortId==='test-a').version;
 assert.equal((await manage(remove)).status,200);
 assert.equal((await manage(remove)).status,409);
 assert.deepEqual((await detached()).filter(r=>r.escortId.startsWith('test-')).map(r=>r.escortId),['test-b']);
 const panelState=await (await manage({action:'clickStats'})).json();
 assert.ok(!('permissions' in panelState));
 const adminHTML=await (await fetch(base+'/casper',{headers:{cookie}})).text();
 assert.ok(adminHTML.includes('id="source-title"'));
 assert.ok(adminHTML.includes('id="bildirimler"'));
 assert.ok(adminHTML.indexOf('id="source-title"')<adminHTML.indexOf('id="profiles-title"'));
 assert.ok(adminHTML.indexOf('id="profiles-title"')<adminHTML.indexOf('id="bildirimler"'));
 assert.equal(adminHTML.split('id="bildirimler"').length-1,1);
 assert.doesNotMatch(adminHTML,/İzinli · Yönet|İzin bekliyor · İncele|Aynı bağlantıya giden/);
 assert.equal((await checkContact()).status,302);
 assert(HOME_NAMES.includes((await panelNames())[added.id]));
 const hide=await post('/api/casper/manage',{action:'save',id:added.id,title:'Gizli profil',photo:'',link:'',order:1,visible:false,actionType:'click'},cookie);
 assert.equal(hide.status,200);
 assert.equal((await checkContact()).status,404);
 assert(!(added.id in await panelNames()));
 const hiddenPanel=await (await fetch(base+'/casper',{headers:{cookie}})).text();
 assert(hiddenPanel.includes('<small class="profile-tab-title">Gizli profil</small><small class="profile-tab-contact'));
 const addedAlias=db.prepare('SELECT alias FROM public_aliases WHERE profile_id=?').get(added.id).alias;assert.notEqual(addedAlias,alias);
 assert.equal((await post('/api/casper/manage',{action:'delete',id:added.id},cookie)).status,200);assert.equal(db.prepare('SELECT profile_id FROM public_aliases WHERE alias=?').get(addedAlias).profile_id,null);
 const counters=await(await post('/api/casper/manage',{action:'clickStats'},cookie)).json();assert.equal(counters.today['test-counter'],3);assert.equal(counters.viewsToday['test-counter'],8);
 for(const route of ['/ur/video-chat/pk/','/ur/bolge/karachi/','/chat-region.svg'])assert.equal((await fetch(base+route)).status,200,route);
 const report=await(await post('/api/casper/manage',{action:'trafficSources',range:'today'},cookie)).json();assert.equal(report.total,1);assert.equal(report.rows[0].source,'google');
 assert.equal((await(await post('/api/casper/manage',{action:'metrics'},cookie)).json()).today,1);
 const tagged={...visit,entryId:'22222222-2222-4222-8222-222222222222',acquisition:{source:'messenger_damla'}};
 for(let i=0;i<2;i++)assert.equal((await post('/api/visitor',tagged)).status,200);
 const openUrl=base+'/api/profile-contact/whatsapp-test-1?open=33333333-3333-4333-8333-333333333333&entry='+tagged.entryId;
 for(let i=0;i<2;i++)assert.equal((await fetch(openUrl,{redirect:'manual'})).status,302);
 const spend={action:'saveMessengerSpend',day,kurus:200,conversations:4};
 assert.equal((await post('/api/casper/manage',spend)).status,401);
 assert.equal((await post('/api/casper/manage',{...spend,kurus:-1},cookie)).status,400);
 assert.equal((await post('/api/casper/manage',spend,cookie)).status,200);
 const daily=await(await post('/api/casper/manage',{action:'trafficSources',view:'unified',range:'today'},cookie)).json();
 const mrow=daily.campaign.days[0];
 assert.equal(daily.total,1);assert.equal(mrow.cost,2);assert.equal(mrow.ratio,25);
 assert.deepEqual([mrow.messenger.visitors,mrow.messenger.entries,mrow.messenger.clickers,mrow.messenger.clicks],[1,1,1,1]);
 const photo=await sharp({create:{width:12,height:12,channels:3,background:'red'}}).png().toBuffer();let urls=[];
 for(let i=0;i<2;i++){const form=new FormData();form.set('photo',new Blob([photo],{type:'image/png'}),'a.png');const response=await fetch(base+'/api/casper/upload',{method:'POST',headers:{origin,cookie},body:form});assert.equal(response.status,200);urls.push((await response.json()).url)}
 assert.equal(urls[0],urls[1]);assert.equal(readdirSync(dir+'/uploads').length,1);assert.equal((await fetch(base+urls[0])).status,200);
 }finally{db?.close();if(child.exitCode===null&&child.signalCode===null){const ended=new Promise(r=>child.once('exit',r));child.kill('SIGKILL');await ended;}rmSync(dir,{recursive:true,force:true})}
});
