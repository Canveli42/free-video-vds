import {test} from 'node:test';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {mkdtempSync,rmSync,readdirSync} from 'node:fs';import {tmpdir} from 'node:os';import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import sharp from 'sharp';
test('server serves pages, protects panel metrics and deduplicates identical uploads',{timeout:20000},async()=>{
 const dir=mkdtempSync(tmpdir()+'/site-perf-'),base='http://127.0.0.1:3198';const seedDb=new DatabaseSync(dir+'/site.sqlite');seedDb.exec('CREATE TABLE records(id TEXT PRIMARY KEY,kind TEXT NOT NULL,data TEXT NOT NULL)');seedDb.prepare('INSERT INTO records VALUES(?,?,?)').run('settings','settings',JSON.stringify({title:'Preview',subtitle:'Preview',pageTitle:'Preview',backgroundColor:'#ffffff',textColor:'#111111',frameColor:'#eeeeee',useClick:true,adImage:'',adImageRatio:1,adLink:''}));seedDb.close();
 const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,DATA_DIR:dir,HOST:'127.0.0.1',PORT:'3198',PUBLIC_ORIGIN:base},stdio:['ignore','pipe','pipe']});let errors='';child.stderr.on('data',b=>errors+=b);let db;
 try{
 let ready=false;for(let i=0;i<100;i++){if(child.exitCode!==null||child.signalCode!==null)break;try{if((await fetch(base+'/api/gallery')).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,50))}assert(ready,errors);
 for(const path of ['/','/blog/','/casper','/sitemap.xml']){const r=await fetch(base+path);assert.equal(r.status,200,path);if(path==='/'){const html=await r.text();assert.match(html,/client\.js\?v=[a-f0-9]{12}/);assert.match(html,/style\.css\?v=[a-f0-9]{12}/)}}
 const blog=await fetch(base+'/blog/');assert.match(await blog.text(),/نئی تحریریں جلد یہاں شائع کی جائیں گی/);
 for(const code of ['en','tr','bn']){const old=await fetch(base+'/blog/'+code+'/',{redirect:'manual'});assert.equal(old.status,301);assert.equal(old.headers.get('location'),'/blog/')}
 const sitemap=await(await fetch(base+'/sitemap.xml')).text();assert(!sitemap.includes('/blog/en/'));assert(!sitemap.includes('/blog/tr/'));assert(!sitemap.includes('/blog/bn/'));
 assert.equal((await fetch(base+'/blog/profile-se-raabta-safety-guide/')).status,404);
 assert.equal((await fetch(base+'/bn/video-chat/bd/')).status,404);assert.equal((await fetch(base+'/ur/bolge/dhaka/')).status,404);assert.equal((await fetch(base+'/en/bolge/karachi/',{redirect:'manual'})).headers.get('location'),'/ur/bolge/karachi/');
 const post=(path,body,cookie='')=>fetch(base+path,{method:'POST',headers:{origin:base,'content-type':'application/json',cookie},body:JSON.stringify(body)});
 assert.equal((await post('/api/casper/manage',{action:'trafficSources'})).status,401);
 const visit={visitorId:'11111111-1111-4111-8111-111111111111',acquisition:{source:'google'}};assert.equal((await post('/api/visitor',visit)).status,200);await post('/api/visitor',{...visit,acquisition:{source:'facebook'}});
 db=new DatabaseSync(dir+'/site.sqlite');const token='a'.repeat(64);db.prepare('INSERT INTO sessions VALUES(?,?)').run(createHash('sha256').update(token).digest('hex'),Date.now()+60000);const cookie='cas_admin='+token;
 const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 db.prepare('INSERT INTO clicks(profile_id,day,total) VALUES(?,?,?)').run('test-counter',day,3);
 db.prepare('INSERT INTO views(profile_id,day,total) VALUES(?,?,?)').run('test-counter',day,8);
 const counters=await(await post('/api/casper/manage',{action:'clickStats'},cookie)).json();assert.equal(counters.today['test-counter'],3);assert.equal(counters.viewsToday['test-counter'],8);
 for(const route of ['/ur/video-chat/pk/','/ur/bolge/karachi/','/chat-region.svg'])assert.equal((await fetch(base+route)).status,200,route);
 const report=await(await post('/api/casper/manage',{action:'trafficSources',range:'today'},cookie)).json();assert.equal(report.total,1);assert.equal(report.rows[0].source,'google');
 assert.equal((await(await post('/api/casper/manage',{action:'metrics'},cookie)).json()).today,1);
 const photo=await sharp({create:{width:12,height:12,channels:3,background:'red'}}).png().toBuffer();let urls=[];
 for(let i=0;i<2;i++){const form=new FormData();form.set('photo',new Blob([photo],{type:'image/png'}),'a.png');const response=await fetch(base+'/api/casper/upload',{method:'POST',headers:{origin:base,cookie},body:form});assert.equal(response.status,200);urls.push((await response.json()).url)}
 assert.equal(urls[0],urls[1]);assert.equal(readdirSync(dir+'/uploads').length,1);assert.equal((await fetch(base+urls[0])).status,200);
 }finally{db?.close();if(child.exitCode===null&&child.signalCode===null){const ended=new Promise(r=>child.once('exit',r));child.kill('SIGKILL');await ended;}rmSync(dir,{recursive:true,force:true})}
});
