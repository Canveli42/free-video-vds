import {checkGate,logoutGate} from './saga-session.mjs';
import {schedulePhotoRotation} from './sources/photo-schedule.mjs';
import {manageManual,manualProfiles} from './manual-models.mjs';
import {setupUploadMaintenance,cleanUploads,protectUpload} from './upload-maintenance.mjs';
import {setupMaintenance} from './maintenance.mjs';
import {messengerCountry} from './lib/messenger-country.mjs';
import {indiaHome,regionalCopy} from './lib/india-locale.mjs';

import {campaignStats,saveCampaignSpend} from './campaign-stats.mjs';
import {setupTraffic,recordSource,sourceReport,contactSource} from './traffic.mjs';
import {Worker} from 'node:worker_threads';
import './sources/events.mjs';
import {publicContact} from './lib/publication.mjs';
import {publishedCard} from './storage.mjs';
import express from 'express';
import {createOperations} from './operations.mjs';
import {languageCountry,connectionSummary} from './lib/turkey-networks.mjs';
import compression from 'compression';
import multer from 'multer';
import sharp from 'sharp';
import {randomBytes,createHash,scrypt,timingSafeEqual,createHmac} from 'node:crypto';
import {promisify} from 'node:util';
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {db,get,put,gallery,publicGallery,publicProfile,dayKey,metrics,clickStats,dataDir,allProfiles,bySlug,cardSelection,directoryCards,backfillProfiles} from './storage.mjs';
import {homeDisplayNames} from './lib/home-display-names.mjs';
import {render,preparePage,findBlogPost,blogPosts,profileDestination} from './dist/render.mjs';
import {findMiraProfile} from './lib/home-profile.mjs';
import {supportCopy,supportPath} from './lib/support-copy.mjs';
import {createSupportStore} from './lib/support-store.mjs';
import {cities,cityBySlug,countryByCode,citiesOf,countries,cityName} from './lib/regions.mjs';
import {bioFor,anonSlug,labelFor,nameFor,ageFor,pickRegion} from './lib/autofill.mjs';
import {pageCopy,INTENTS} from './lib/page-copy.mjs';
import {PUBLIC_LANGS as LANGS,isPublicLang,prefersTurkish,detectPublicLanguage,homePath,homeCanonical,homeCopy,blogPath,blogPagePath,topicLabel} from './lib/public-language.mjs';
setupTraffic(db);
setupMaintenance(db);
setupUploadMaintenance(db);
backfillProfiles();
const argValue=(flag)=>{const i=process.argv.indexOf(flag);return i<0?undefined:process.argv[i+1]};
const app=express(),port=Number(process.env.PORT||argValue('--port')||3000),host=process.env.HOST||argValue('--host')||'127.0.0.1';
const publicOrigin=process.env.PUBLIC_ORIGIN?new URL(process.env.PUBLIC_ORIGIN).origin:null;
if(process.env.NODE_ENV==='production'&&!publicOrigin)throw Error('PUBLIC_ORIGIN gerekli.');
const uploadDir=resolve(dataDir,'uploads');mkdirSync(uploadDir,{recursive:true});
const hash=v=>createHash('sha256').update(v).digest('hex');
const metaPixelHead=readFileSync(resolve('dist/meta-pixel-head.js'),'utf8');
const browserFiles=['client.js','blog-client.js','admin-client.js'];
const assetHash=name=>hash(readFileSync(resolve('dist',name))).slice(0,12);
const assetVersions={
  css:assetHash('style.css'),
  js:hash(readFileSync(resolve('dist/client.js'))).slice(0,12),
  blog:assetHash('blog-client.js'),
  admin:assetHash('admin-client.js')
};
const scriptURLs={
  public:`/assets/client.js?v=${assetVersions.js}`,
  blog:`/assets/blog-client.js?v=${assetVersions.blog}`,
  admin:`/assets/admin-client.js?v=${assetVersions.admin}`
};
let key=get('challenge-key');if(!key){key=randomBytes(32).toString('hex');put('challenge-key','private',key)}
const sign=v=>createHmac('sha256',key).update(v).digest('hex');
const safeEqual=(a,b)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)};
db.exec("CREATE TABLE IF NOT EXISTS views(profile_id TEXT NOT NULL,day TEXT NOT NULL,total INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(profile_id,day));CREATE INDEX IF NOT EXISTS views_day ON views(day);");
app.disable('x-powered-by');app.set('trust proxy','loopback');app.use(compression({threshold:1024}));
app.use((req,res,next)=>{res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY'});if(req.path.startsWith('/casper')||req.path.startsWith('/api/'))res.set('Cache-Control','no-store');if(req.path.startsWith('/casper')||req.path.startsWith('/api/casper'))res.set('X-Robots-Tag','noindex, nofollow');next()});
app.use((req,res,next)=>{if(publicOrigin&&req.hostname.toLowerCase()==='www.'+new URL(publicOrigin).hostname.toLowerCase())return res.redirect(301,publicOrigin+req.originalUrl);next()});

// SAGA CAS SSO
const gateVerified=new WeakSet();
function authorized(req){return gateVerified.has(req)}
async function casperGate(req,res,next){
  let path;
  try{path=decodeURIComponent(req.path)}catch{return res.status(400).end()}
  if(!/^\/(?:casper(?:\/|$)|api\/casper(?:\/|$)|assets\/admin-client\.js\/?$)/i.test(path))return next();
  res.set('Cache-Control','private, no-store');
  res.set('X-Robots-Tag','noindex, nofollow');
  if(req.headers.host!=='freevideochatlive.com'||req.socket.remoteAddress!=='127.0.0.1')return res.status(403).end();
  let result;
  try{result=await checkGate(req,'freevideochatlive.com')}catch{result=503}
  if(result!==204){
    if(result===401&&req.method==='GET'&&/^\/casper\/?$/i.test(path))return res.redirect(302,'/_auth/');
    if(result!==401&&result!==403)return res.status(503).json({error:'Doğrulama hizmetine ulaşılamadı.'});
    return res.status(result).json({error:'Yönetici doğrulaması gerekli.'});
  }
  gateVerified.add(req);
  return next();
}
async function casperLogout(req,res){
  let revoked=false;
  try{revoked=await logoutGate(req,'freevideochatlive.com')}catch{}
  if(revoked!==true)return res.status(503).json({error:'Çıkış doğrulanamadı. Lütfen tekrar deneyin.'});
  res.clearCookie('__Host-gate',{path:'/',sameSite:'strict',secure:true,httpOnly:true});
  res.clearCookie('cas_admin',{path:'/'});
  try{
    const legacy=cookie(req);
    if(/^[a-f0-9]{64}$/.test(legacy))db.prepare('DELETE FROM sessions WHERE token=?').run(hash(legacy));
  }catch{return res.status(503).json({error:'Eski oturum temizlenemedi.'})}
  return res.json({ok:true});
}
app.use(casperGate);
// END SAGA CAS SSO
app.use(express.json({limit:'32kb'}));
app.use('/legal',express.static(resolve('public/legal'),{index:false,maxAge:'1h'}));
app.get('/pk/',(req,res)=>res.redirect(302,'/en/'+querySuffix(req)));
const operations=createOperations({dataDir,db});
const support=createSupportStore(db);
db.exec('PRAGMA busy_timeout=150');
const noTrack=req=>req.query.optout==='1'||req.get('DNT')==='1'||req.get('Sec-GPC')==='1';
const isBusy=e=>[5,6].includes(e?.errcode&255);
const retry=res=>res.status(503).set('Retry-After','2').json({error:'Veritabanı meşgul. Lütfen tekrar deneyin.'});
function turkishVisitor(req) {
  return prefersTurkish(req.get('Accept-Language'), languageCountry(req));
}
function detectLang(req){return turkishVisitor(req) ? 'tr' : detectPublicLanguage(req.headers['accept-language']||'');}
const querySuffix=req=>req.originalUrl.includes('?')?req.originalUrl.slice(req.originalUrl.indexOf('?')):'';
app.get(['/mira','/mira/'],(req,res)=>res.redirect(301,'/en/'+querySuffix(req)));
function negotiated(req,res){res.vary('Accept-Language');res.vary('CF-IPCountry');res.set('Cache-Control','private, no-store');return detectLang(req);}
// IndexNow anahtar dosyası
app.get('/f7c1a9e4b2d6538a0c5f4e7b9d1a3c60.txt', (req, res) => res.type('text/plain').send('f7c1a9e4b2d6538a0c5f4e7b9d1a3c60'));
// Eski Wix URL'lerini yeni sayfalara taşı: indekslenmiş ölü bağlantılar 404 yerine 301 döner.
const LEGACY={
  '/sexy-long-my-videos-listie-dick-sec-video':'/',
  '/pic15.html':'/', '/pic63.html':'/', '/pic98.html':'/', '/pic182.html':'/'
};
app.use((req,res,next)=>{
  const path=req.path;
  if(req.method!=='GET'&&req.method!=='HEAD')return next();
  if(LEGACY[path])return res.redirect(301,LEGACY[path]);
  if(/^\/[a-z0-9-]+\.html$/i.test(path))return res.redirect(301,'/');
  if(/^\/[a-z0-9-]{3,}$/i.test(path)){
    const known=['/casper','/blog','/sitemap.xml','/robots.txt'].includes(path);
    if(!known&&!cityBySlug(path.slice(1))&&!countryByCode(path.slice(1))&&!INTENTS.includes(path.slice(1)))return res.redirect(301,'/');
  }
  next();
});
for(const name of ['favicon.svg','favicon.ico','favicon-32.png','apple-touch-icon.png']) app.get('/'+name,(_req,res)=>res.sendFile(resolve('public',name),{maxAge:'1d'}));
// Cache only the exact CSS/JS versions included in the current HTML for longer.
const versionedURLs=new Set([...Object.values(scriptURLs),'/assets/style.css?v='+assetVersions.css]);
app.use('/assets',express.static(resolve('dist'),{index:false,maxAge:'1h',setHeaders(res){
  if(authorized(res.req))return res.set('Cache-Control','private, no-store');
  if(versionedURLs.has(res.req.originalUrl))res.set('Cache-Control','public, max-age=2592000, immutable');
}}));
app.use('/blog-assets',express.static(resolve('public/blog-assets'),{index:false,maxAge:'1y',immutable:true}));
app.get('/chat-region.svg',(_req,res)=>res.sendFile(resolve('public/chat-region.svg'),{maxAge:'1d'}));
app.get('/model-offline-placeholder.webp',(_req,res)=>res.sendFile(resolve('public/model-offline-placeholder.webp')));
app.use('/images/pool',express.static(resolve('dist/pool'),{index:false,maxAge:'1d'}));
app.use('/images',express.static(resolve('public/images'),{index:false,maxAge:'1d'}));
app.use('/uploads',express.static(uploadDir,{index:false,maxAge:'1d',setHeaders(res){res.set('Content-Security-Policy',"default-src 'none'; sandbox")}}));
function cookie(req){return req.headers.cookie?.split(';').map(v=>v.trim()).find(v=>v.startsWith('cas_admin='))?.slice(10)||''}
function auth(req,res,next){if(!authorized(req))return res.status(401).json({error:'Tekrar giriş yapın.'});next()}
function origin(req,res,next){const expected=publicOrigin||`http://${req.headers.host}`;if(req.get('origin')!==expected)return res.status(403).json({error:'İstek doğrulanamadı.'});next()}
function challenge(){const a=1+Math.floor(Math.random()*9),b=1+Math.floor(Math.random()*9);const payload=Buffer.from(JSON.stringify({a,b,expires:Date.now()+300000,nonce:randomBytes(12).toString('hex')})).toString('base64url');return {question:`${a} + ${b} = ?`,token:payload+'.'+sign(payload)}}
function namesFor(cards) {
  const names=homeDisplayNames(db,cards);
  return Object.fromEntries(cards.map(p=>[p._id,names.get(p._id)]));
}
function panelHomeNames(sourceGallery=gallery()){
  return namesFor(cardSelection(sourceGallery.profiles).cards);
}
function sourceStatus(){
 const config=Object.fromEntries(db.prepare("SELECT key,value FROM source_config WHERE key IN ('last_run','last_success','last_success_count','listing_fails','last_failure_reason','last_detail_failures','last_status','last_listing','last_listing_count','next_retry_at','feed_mode')").all().map(r=>[r.key,r.value]));
 const [stamp,n]=(config.last_run||'0:0').split(':').map(Number);
 const lastComplete=Number(config.last_success)||0, feedMode=config.feed_mode||'disabled';
 const lastSuccess=Number(config.last_listing)||lastComplete||(n>0?stamp:db.prepare('SELECT MAX(last_seen) AS t FROM source_profiles').get().t||0);
 const lastCount=Number(config.last_listing_count)||Number(config.last_success_count)||n||(lastSuccess?db.prepare('SELECT COUNT(*) n FROM source_profiles WHERE last_seen=?').get(lastSuccess).n:0);
 const failedRounds=Number(config.listing_fails)||0;
 const reasons={
   unconfigured:'İzinli kaynak bağlantısı tanımlanmadı. Mevcut liste korunuyor.',config:'Kaynak ayarlarını kontrol et.',
   blocked:'Kaynak erişim doğrulaması istiyor veya isteği sınırlandırdı.',
   consent:'Kaynak oturum veya onay istiyor.',
   timeout:'Yanıt zamanında gelmedi.',network:'Bağlantı kurulamadı.',http:'Kaynak geçerli bir sayfa döndürmedi.',
   upstream:'Kaynak sunucu hata verdi.',empty:'Liste boş döndü.',format:'Kart yapısı doğrulanamadı.',
   exception:'İşlem tamamlanamadı.',partial:'Eksik liste reddedildi.',database_busy:'Veritabanı meşgul.',
   detail:(Number(config.last_detail_failures)||0)+' profilin ayrıntısı eksik. Mevcut bilgiler korundu.'
 };
 const reason=reasons[config.last_failure_reason]||(failedRounds?'Mevcut kartlar korunuyor.':'');
 return {feedMode,lastComplete,stale:!lastComplete||Date.now()-lastComplete>7200000,nextAttempt:feedMode==='disabled'?0:Number(config.next_retry_at)||0,lastRun:stamp||0,lastSuccess,lastCount,failedRounds,reason,code:Number(config.last_status)||undefined};
}
// Only records detached from both the gallery and the photo pool can be removed.
const detachedWhere="s.source='escortnews' AND s.locked=1 AND s.profile_id IS NULL AND s.photo_id IS NULL AND s.auto_hidden=1 AND s.missing_since IS NOT NULL AND NOT EXISTS(SELECT 1 FROM records r WHERE r.id='src'||s.escort_id) AND NOT EXISTS(SELECT 1 FROM photo_pool p WHERE p.profile_id=s.escort_id)";
const detachedSelect="SELECT s.escort_id AS escortId,s.name,s.phone,s.first_seen,s.last_seen,s.missing_since FROM source_profiles s WHERE "+detachedWhere;
const detachedVersion=row=>sign('detached:'+JSON.stringify(row));
function detachedCards(){
 return db.prepare(detachedSelect+' ORDER BY s.last_seen DESC,s.escort_id').all().map(row=>({
   escortId:row.escortId,name:row.name,locked:true,lastSeen:row.last_seen,
   suffix:String(row.phone||'').replace(/[^0-9]/g,'').slice(-4),version:detachedVersion(row)
 }));
}
function sourceLocks(){
 return Object.fromEntries(db.prepare('SELECT profile_id,locked FROM source_profiles WHERE profile_id IS NOT NULL').all().map(r=>[r.profile_id,!!r.locked]));
}
app.get('/api/gallery',(req,res)=>res.set('Cache-Control','private, no-store').json(publicGallery({ home:req.query.view==='home' })));
function reportProfile(id) {
  if (typeof id !== 'string' || !id || id.length > 160) return null;
  const profile = publishedCard(id);
  if (profile?._id !== id || profile.visible === false) return null;
  const displayed=db.prepare('SELECT name FROM home_display_names WHERE profile_id=?').get(id);
  return { id, name: displayed?.name || publicProfile(profile).title, reportToken:publicContact(profile,key).reportToken };
}
app.post('/api/support', origin, (req, res) => {
  const { profileId, reason, message } = req.body || {};
  const profile = reportProfile(profileId);
  if (profileId !== undefined && !profile) return res.status(404).json({ ok: false });
  if(profile && req.body.reportToken!==undefined && req.body.reportToken!==profile.reportToken)return res.status(409).json({ok:false});
  const day = dayKey();
  const status = support.submit({ profile, reason, message, day, rateKey: sign('support:' + day + ':' + req.ip) });
  res.status(status).json({ ok: status === 201 });
});
import {createPublicKey as dailyPublicKey,verify as verifyDaily} from 'node:crypto';
const dailyKey=dailyPublicKey({format:'jwk',key:{kty:'EC',crv:'P-256',...{
  "x": "Hl0R2lKkKvzcUZtfbzTqkjAiNoKKwvj3aSMxUZN0uro",
  "y": "XeDo64VTpvGw5h9OFQpbJknuMIG7lvhIoPLu73JyOJg"
}}});
app.post('/api/panel-daily-total',(req,res)=>{
 res.set('Cache-Control','private, no-store');
 const stamp=req.get('x-report-time')||'', sig=req.get('x-report-signature')||'';
 const now=Date.now(), day=dayKey(now-86400000);
 if(!/^\d{13}$/.test(stamp)||Math.abs(now-Number(stamp))>90000||!/^[A-Za-z0-9+/]{86}==$/.test(sig)
    ||!verifyDaily('sha256',Buffer.from('freevideochatlive.com/daily/'+day+'/'+stamp),{key:dailyKey,dsaEncoding:'ieee-p1363'},Buffer.from(sig,'base64')))return res.sendStatus(404);
 try{
  const m=metrics();
  if(dayKey(Date.parse(m.asOf)-86400000)!==day)return res.sendStatus(503);
  const counts=db.prepare(`SELECT count(*) n, count(case when s.source='google' then 1 end) g,
   count(case when s.source='direct' then 1 end) d,
   count(case when s.source not in ('google','direct') then 1 end) r
   FROM visitors v LEFT JOIN traffic_sources s ON v.day=s.day AND v.id=s.id WHERE v.day=?`).get(day);
  if(counts.n!==m.yesterday)return res.sendStatus(503);
  return res.json({day,n:m.yesterday,g:counts.g,d:counts.d,r:counts.r});
 }catch{return res.sendStatus(503)}
});
app.post('/api/visitor',origin,(req,res)=>{
 if(noTrack(req))return res.json({ok:true});
 const {visitorId:id,acquisition,entryId}=req.body||{};
 const validId=value=>typeof value==='string'&&/^[a-f0-9-]{36}$/i.test(value);
 if(!validId(id)||(entryId!==undefined&&!validId(entryId)))return res.status(400).json({error:'Kimlik geçersiz.'});
 const day=dayKey(),now=Date.now();
 db.prepare('INSERT INTO visitors(id,day,last_seen) VALUES(?,?,?) ON CONFLICT(id,day) DO UPDATE SET last_seen=excluded.last_seen').run(id,day,now);
 if(acquisition||entryId)recordSource(db,id,day,acquisition,now,entryId,entryId?messengerCountry(req.ip):undefined);
 res.json({ok:true});
});
const incrementContact = db.prepare('INSERT INTO clicks(profile_id,day,total) VALUES(?,?,1) ON CONFLICT(profile_id,day) DO UPDATE SET total=total+1');
const rememberContact = db.prepare('INSERT INTO contact_opens(profile_id,open_id,recorded_at) VALUES(?,?,?) ON CONFLICT(profile_id,open_id) DO NOTHING');

function recordContact(profileId, openId, entry) {
  const count = day => {
    incrementContact.run(profileId, day);
    try { contactSource(db,day,entry); } catch (err) { console.error('Contact attribution failed',err.message); }
  };
  if (typeof openId !== 'string' || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(openId)) {
    count(dayKey());
    return;
  }
  const now = Date.now();
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('DELETE FROM contact_opens WHERE profile_id=? AND open_id=? AND recorded_at<?').run(profileId,openId,now-86400000);
    if (rememberContact.run(profileId, openId, now).changes) count(dayKey(now));
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
app.get('/api/profile-contact/:id', (req, res) => {
  res.set({'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'});
  const profile = publishedCard(req.params.id);
  if (profile?._id !== req.params.id || profile.visible === false || !profile.link) return res.sendStatus(404);
  let target;
  try { target = profileDestination(profile.link); } catch { return res.sendStatus(404); }
  if (!target) return res.sendStatus(404);
  const purpose = [req.get('purpose'), req.get('sec-purpose')].join(' ');
  if (!noTrack(req)&&req.method === 'GET' && !/prefetch|prerender/i.test(purpose)) {
    try{recordContact(profile._id, req.query.open, req.query.entry)}catch(e){if(!isBusy(e))throw e;console.warn('Contact metrics skipped: busy')}
  }
  res.set('X-Robots-Tag', 'noindex, nofollow').redirect(302, target);
});
app.post('/api/profile-click',origin,(req,res)=>{if(noTrack(req))return res.json({ok:true});const p=publishedCard(req.body?.profileId);if(!p||p.visible===false||!p.link)return res.status(400).json({error:'Profil bulunamadı.'});db.prepare('INSERT INTO clicks(profile_id,day,total) VALUES(?,?,1) ON CONFLICT(profile_id,day) DO UPDATE SET total=total+1').run(p._id,dayKey());res.json({ok:true})});
app.post('/api/casper/login',origin,auth,(_req,res)=>res.status(410).json({error:'Giriş için yönetici doğrulama sayfasını açın.'}));
app.post('/api/casper/logout',origin,auth,casperLogout);
const string=(v,max=200)=>{if(typeof v!=='string'||v.length>max)throw Error('Alan uzunluğunu kontrol edin.');return v.trim()};
const photo=v=>{v=string(v,2048);if(v&&!/^\/(uploads|images)\/[a-zA-Z0-9_./-]+$/.test(v))throw Error('Yüklenen fotoğrafı seçin.');if(v.includes('..'))throw Error('Fotoğraf yolu geçersiz.');if(v.startsWith('/uploads/'))protectUpload(db,v);return v};
app.post('/api/casper/manage',origin,auth,async(req,res)=>{try{const b=req.body||{};
 if(b.action==='events'){
   const before=Number.isSafeInteger(b.before)&&b.before>0?b.before:Number.MAX_SAFE_INTEGER;
   const cutoff=Date.now()-604800000;
   const rows=db.prepare("SELECT c.id,c.escort_id,c.kind,CASE WHEN c.kind='phone' THEN 'Numara değişti' ELSE c.detail END AS detail,c.created_at,p.name FROM source_changes c LEFT JOIN source_profiles p ON p.escort_id=c.escort_id WHERE c.id<? AND c.created_at>=? ORDER BY c.id DESC LIMIT 51").all(before,cutoff);
   const total=db.prepare('SELECT COUNT(*) n FROM source_changes WHERE created_at>=?').get(cutoff).n;
   const last=db.prepare("SELECT value FROM source_config WHERE key='last_run'").get()?.value||null;
   const more=rows.length>50;if(more)rows.pop();
   return res.json({events:rows,last,total,nextBefore:more?rows.at(-1).id:null});
 }
 if(b.action==='clearEvents'){
   if(!Number.isSafeInteger(b.throughId)||b.throughId<=0 || !db.prepare('SELECT 1 FROM source_changes WHERE id=?').get(b.throughId))return res.status(409).json({error:'Rapor değişti. Yenile ve tekrar dene.'});
   const change=db.prepare('DELETE FROM source_changes WHERE id<=? AND created_at>=?').run(b.throughId,Date.now()-604800000);
   return res.json({ok:true,removed:change.changes});
 }
 if(b.action==='supportInbox')return res.json(support.page(b.before));
 if(b.action==='supportReviewed'){const ok=support.markReviewed(b.id);return res.status(ok?200:404).json({ok})}
 if(b.action==='health'){
   const report=operations.status(),source=sourceStatus();
   const warning=source.feedMode==='disabled'?'Kaynak bağlantısı bekleniyor.':source.stale?'Tam liste güncellemesi gecikmiş.':'';
   return res.json({...report,source,connection:connectionSummary(req),status:warning&&report.status==='ok'?'warning':report.status,warnings:warning?[...report.warnings,warning]:report.warnings});
 }
 if(b.action==='saveMessengerSpend'){
  const result=saveCampaignSpend(db,b,dayKey());
  if(!result)return res.status(400).json({error:'Tarih, harcama veya konuşma sayısını kontrol et.'});
  return res.json({ok:true});
 }
 if(b.action==='trafficSources'){
  const today=dayKey(), unified=b.view==='unified';
  const report=sourceReport(db,b.range,today,unified);
  if(unified)report.campaign=campaignStats(db,report.start,report.end,today);
  return res.json(report);
 }
if(['manualList','manualCreate','manualDelete'].includes(b.action)){
 try {
  const result=manageManual(db,b,profileDestination);
  return res.status(result.status).json(result.body);
 } catch (err) {
  console.error('Manual models',err.code || 'manual-action');
  return res.status(503).json({error:'Manuel listeye ulaşılamadı. Listeyi yenileyip tekrar kontrol et.'});
 }
}
if(b.action==='metrics')return res.json(metrics());
if(b.action==='clickStats'){
 const {profiles}=gallery();
 const {cards,manual,excluded}=cardSelection(profiles);
 return res.json({...clickStats(),profiles,homeNames:namesFor(cards),manualProfiles:manual,
   supportPending:support.pending(),
   detachedLocks:detachedCards(),
   locks:sourceLocks(),excluded,syncInfo:sourceStatus()});
}
if(b.action==='sourceLocks'){
 return res.json({locks:sourceLocks()});
}
if(b.action==='deleteDetached'){
 if(b.confirmed!==true||typeof b.escortId!=='string'||!b.escortId||typeof b.version!=='string')
   return res.status(400).json({error:'Silmek istediğin kaydı doğrula.'});
 db.exec('BEGIN IMMEDIATE');
 try {
  const row=db.prepare(detachedSelect+' AND s.escort_id=?').get(b.escortId);
  if(!row||detachedVersion(row)!==b.version){
   db.exec('ROLLBACK');
   return res.status(409).json({error:'Kayıt değişti. Listeyi yenileyip tekrar kontrol et.'});
  }
  const result=db.prepare('DELETE FROM source_profiles AS s WHERE s.escort_id=? AND '+detachedWhere).run(b.escortId);
  if(result.changes!==1)throw Error('Kayıt silinemedi.');
  db.exec('COMMIT');
  return res.json({ok:true});
 }catch(error){if(db.isTransaction)db.exec('ROLLBACK');throw error}
}
if(b.action==='sourceToggle'){
 let on;
 db.exec('BEGIN IMMEDIATE');
 try {
  const row=b.escortId&&!b.profileId?db.prepare('SELECT escort_id,profile_id,locked FROM source_profiles WHERE escort_id=? AND profile_id IS NULL').get(String(b.escortId)):
    b.profileId&&!b.escortId?db.prepare('SELECT escort_id,profile_id,locked FROM source_profiles WHERE profile_id=?').get(String(b.profileId)):null;
  if(!row){db.exec('ROLLBACK');return res.status(404).json({error:'Profil yok.'})}
  if(typeof b.locked!=='boolean'||b.expectedLocked!==!!row.locked){
    db.exec('ROLLBACK');return res.status(409).json({error:'Durum başka bir oturumda değişti. Güncel listeyi kontrol et.'});
  }
  on=typeof b.locked==='boolean'?b.locked:!row.locked;
  db.prepare('UPDATE source_profiles SET locked=? WHERE escort_id=?').run(on?1:0,row.escort_id);
  if(row.profile_id){const p=get(row.profile_id);if(p){p.visible=!on;put(row.profile_id,'profile',p)}}
  db.exec('COMMIT');
 }catch(error){if(db.isTransaction)db.exec('ROLLBACK');throw error}
 return res.json({ok:true,locked:on,homeNames:panelHomeNames()});
}if(b.action==='settings'){const s={...get('settings')};for(const f of ['title','subtitle','pageTitle']){s[f]=string(b[f]);if(!s[f])throw Error('Başlık boş olamaz.')}for(const f of ['backgroundColor','textColor','frameColor']){if(!/^#[a-f\d]{6}$/i.test(b[f]))throw Error('Renk geçersiz.');s[f]=b[f]}if(typeof b.useClick!=='boolean')throw Error('Seçim geçersiz.');s.useClick=b.useClick;s.adImage=photo(b.adImage||'');s.adImageRatio=Number(b.adImageRatio);if(!Number.isFinite(s.adImageRatio)||s.adImageRatio<.1||s.adImageRatio>10)throw Error('Görsel oranı geçersiz.');s.adLink=profileDestination(string(b.adLink||'',2048));put('settings','settings',s);return res.json({ok:true})}
if(b.action==='add'){if(!['click','whatsapp'].includes(b.actionType))throw Error('Kart seçeneği geçersiz.');const id=crypto.randomUUID(),all=allProfiles();put(id,'profile',{_id:id,title:'Yeni profil',slug:anonSlug(id),anon:true,label:labelFor(id),name:nameFor(id),age:ageFor(id),photo:'',link:'',order:Date.now(),visible:true,actionType:b.actionType,region:pickRegion(all)});return res.json({ok:true,id})}
if(typeof b.id!=='string'||!get(b.id)||!gallery().profiles.some(p=>p._id===b.id))return res.status(404).json({error:'Profil bulunamadı.'});if(b.action==='delete'){db.prepare("DELETE FROM records WHERE id=? AND kind='profile'").run(b.id);return res.json({ok:true})}if(b.action!=='save')throw Error('İşlem geçersiz.');if(!['click','whatsapp'].includes(b.actionType)||typeof b.visible!=='boolean'||!Number.isFinite(b.order)||b.order<0||b.order>1e15)throw Error('Profil bilgileri geçersiz.');const old=get(b.id),title=string(b.title,150);put(b.id,'profile',{...old,title,slug:old.slug||anonSlug(b.id),photo:photo(b.photo),link:profileDestination(string(b.link,2048)),order:b.order,visible:b.visible,actionType:b.actionType});res.json({ok:true})}catch(e){if(isBusy(e))return retry(res);res.status(400).json({error:e.code?'İşlem tamamlanamadı.':e.message})}});
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:6*1024*1024,files:1,fields:0}});
app.post('/api/casper/upload',origin,auth,upload.single('photo'),async(req,res,next)=>{try{if(!req.file)throw Error('Fotoğraf seçin.');const buffer=await sharp(req.file.buffer,{limitInputPixels:40000000,animated:false}).rotate().resize(1600,1600,{fit:'inside',withoutEnlargement:true}).webp({quality:85}).toBuffer();const name=hash(buffer)+'.webp';if(!existsSync(resolve(uploadDir,name)))writeFileSync(resolve(uploadDir,name),buffer,{mode:0o640,flag:'wx'});protectUpload(db,'/uploads/'+name);res.json({url:'/uploads/'+name})}catch{res.status(400).json({error:'JPG, PNG veya WebP fotoğraf seçin.'})}});
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
app.use((req,res,next)=>{
  if(req.method!=='GET'&&req.method!=='HEAD')return next();
  if(/^\/blog\/bn\/?$/.test(req.path))return res.redirect(301,'/blog/'+querySuffix(req));
  if(req.path==='/en')return res.redirect(301,'/en/'+querySuffix(req));
  if(/^\/(?:ur|tr)\/?$/.test(req.path))return res.redirect(301,'/'+querySuffix(req));
  if(/^\/blog(?:\/[^/]+)*$/.test(req.path)&&!req.path.endsWith('/'))return res.redirect(301,req.path+'/'+querySuffix(req));
  next();
});
app.get('/robots.txt',(req,res)=>res.type('text').send(`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /casper\nSitemap: ${publicOrigin||'http://'+req.headers.host}/sitemap.xml\n`));
function pageUrls(){
  const urls=['/',...blogPosts.map(p=>'/blog/'+p.slug+'/')];
  for(const lang of LANGS) {
    const count=Math.max(1,Math.ceil(blogPosts.filter(p=>(p.language||'ur')===lang).length/20));
    for(let page=1;page<=count;page++) urls.push(blogPagePath(lang,page));
  }
  for(const l of LANGS) for(const c of cities) urls.push('/'+l+'/bolge/'+c.slug+'/');
  for(const l of LANGS){for(const c of countries) urls.push('/'+l+'/video-chat/'+c.code+'/');for(const i of INTENTS) urls.push('/'+l+'/video-chat/'+i+'/')}
  return [...new Set(urls)];
}
function lastMod(path){
  const post=path.startsWith('/blog/')?blogPosts.find(p=>path==='/blog/'+p.slug+'/'):null;
  return (post?.modifiedAt||post?.publishedAt||'').slice(0,10);
}
app.get('/sitemap.xml',(req,res)=>{const base=publicOrigin||'http://'+req.headers.host;const body=pageUrls().map(p=>{const pri=p==='/'?'1.0':p.startsWith('/blog/')&&p!=='/blog/'?'0.7':p.startsWith('/blog')?'0.8':p.startsWith('/p/')?'0.6':'0.5';return `<url><loc>${esc(base+p)}</loc>${lastMod(p)?'<lastmod>'+lastMod(p)+'</lastmod>':''}<priority>${pri}</priority></url>`}).join('');res.type('xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`)});
function shell(req,res,input,meta){
  const props=preparePage(input);
  const script=props.page==='admin'?scriptURLs.admin:props.blog?scriptURLs.blog:scriptURLs.public;
  const base=publicOrigin||'http://'+req.headers.host;
  const canonical=base+meta.canonicalPath;
  const lang=meta.lang||'en';
  const locale=props.india ? lang+'_IN' : ({en:'en_US',ur:'ur_PK',tr:'tr_TR',bn:'bn_BD'}[lang]||'en_US');
  if (props.india) res.set('Content-Language',lang);
  const socialImage=meta.image||base+'/blog-assets/conversation-v3-1200.webp';
  const serialized=JSON.stringify(props).replace(/</g,'\\u003c');
  const pixel=!noTrack(req)&&props.page==='home'&&req.query.utm_source==='facebook'?'<script id="meta-pixel-head">'+metaPixelHead+'</script>':'';
  const ld=(meta.schemas||[]).map(s=>`<script type="application/ld+json">${JSON.stringify(s).replace(/</g,'\\u003c')}</script>`).join('');
  const alternates=meta.alternates?meta.alternates.map(a=>`<link rel="alternate" hreflang="${a.lang}" href="${esc(base+a.path)}">`).join(''):'';
  res.type('html').send(`<!doctype html><html lang="${lang}" dir="${lang==='ur'?'rtl':'ltr'}"><head><meta charset="utf-8"><link rel="icon" href="/favicon.ico?v=1" sizes="16x16 32x32 48x48"><link rel="icon" type="image/svg+xml" href="/favicon.svg?v=1" sizes="any"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=1" sizes="180x180"><meta name="theme-color" content="#111318"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(meta.title)}</title><meta name="description" content="${esc(meta.description)}"><link rel="canonical" href="${esc(canonical)}"><meta property="og:locale" content="${locale}"><meta property="og:type" content="${meta.type||'website'}"><meta property="og:site_name" content="Free Video Chat Live"><meta property="og:title" content="${esc(meta.title)}"><meta property="og:description" content="${esc(meta.description)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(socialImage)}">${meta.imageAlt?`<meta property="og:image:alt" content="${esc(meta.imageAlt)}"><meta name="twitter:image:alt" content="${esc(meta.imageAlt)}">`:``}<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${esc(socialImage)}"><meta name="twitter:title" content="${esc(meta.title)}"><meta name="twitter:description" content="${esc(meta.description)}"><meta name="robots" content="${meta.noindex?'noindex,nofollow':'max-image-preview:large'}"><link rel="stylesheet" href="/assets/style.css?v=${assetVersions.css}">${ld}${alternates}${pixel}</head><body><div id="app">${render(props)}</div><script id="initial-data" type="application/json">${serialized}</script><script type="module" src="${script}"></script></body></html>`);
}
const profileView=publicProfile;
app.get(['/p/:slug','/p/:slug/'],(req,res)=>{res.set({'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'});const p=publishedCard(bySlug(req.params.slug)?._id);if(!p||p.visible===false)return res.status(404).send('Profil bulunamadı.');let target;try{target=profileDestination(p.link)}catch{return res.status(404).send('Profil bağlantısı bulunamadı.')}if(!target)return res.status(404).send('Profil bağlantısı bulunamadı.');res.redirect(302,target)});
function contentPage(kind,slug,lang){
  if(kind==='bolge'){
    const c=cityBySlug(slug);if(!c)return null;
    const copy=pageCopy('city',lang,{city:cityName(c,lang),citySlug:c.slug,country:countryByCode(c.country)?.name?.[lang]||''});
    return {kind:'region',copy,payload:{city:{slug:c.slug,name:cityName(c,lang),country:c.country,countryName:countryByCode(c.country)?.name?.[lang]||''},profiles:directoryCards().filter(p=>p.region===c.slug).map(profileView),siblings:citiesOf(c.country).filter(x=>x.slug!==c.slug).map(x=>({slug:x.slug,name:cityName(x,lang)}))}};
  }
  if(kind==='ulke'){
    const c=countryByCode(slug);if(!c)return null;
    const copy=pageCopy('country',lang,{country:c.name[lang]});
    const countryCities=citiesOf(c.code);
    const counts=new Map(countryCities.map(city=>[city.slug,0]));
    const profiles=directoryCards().filter(p=>counts.has(p.region));
    for(const p of profiles)counts.set(p.region,counts.get(p.region)+1);
    return {kind:'country',copy,payload:{country:{code:c.code,name:c.name[lang]},cities:countryCities.map(x=>({slug:x.slug,name:cityName(x,lang),count:counts.get(x.slug)})),profiles:profiles.map(profileView)}};
  }
  if(INTENTS.includes(slug)){
    const copy=pageCopy('intent',lang,{slug});
    return {kind:'intent',copy,payload:{intent:slug,profiles:directoryCards().map(profileView)}};
  }
  return null;
}
function faqSchema(copy){return {'@context':'https://schema.org','@type':'FAQPage',mainEntity:(copy.faq||[]).filter(([q])=>q).map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}}
function renderContent(kind,slug,req,res,forced){
  const lang=forced?(isPublicLang(forced)?forced:'ur'):negotiated(req,res);
  const built=contentPage(kind,slug,lang);if(!built)return notFound(req,res,lang);
  const seg=built.kind==='region'?'bolge':'video-chat';
  if(forced&&!isPublicLang(forced)) return res.redirect(301,'/ur/'+seg+'/'+slug+'/'+querySuffix(req));
  if(!forced) return res.redirect(302,'/'+lang+'/'+seg+'/'+slug+'/'+querySuffix(req));
  if(!req.path.endsWith('/')) return res.redirect(301,'/'+lang+'/'+seg+'/'+slug+'/'+querySuffix(req));
  const base=publicOrigin||'http://'+req.headers.host;
  const pathFor=l=>'/'+l+'/'+seg+'/'+slug+'/';
  const crumbs=[{'@type':'ListItem',position:1,name:homeCopy[lang].home,item:base+homeCanonical(lang)}];
  if(built.kind==='region')crumbs.push({'@type':'ListItem',position:2,name:built.payload.city.countryName,item:base+'/'+lang+'/video-chat/'+built.payload.city.country+'/'});
  crumbs.push({'@type':'ListItem',position:crumbs.length+1,name:built.copy.h1,item:base+pathFor(lang)});
  shell(req,res,{page:built.kind,lang,...built.payload,copy:built.copy},{lang,title:built.copy.title,description:built.copy.description,canonicalPath:pathFor(lang),type:'website',alternates:[...LANGS.map(l=>({lang:l,path:pathFor(l)})),{lang:'x-default',path:pathFor('en')}],schemas:[{'@context':'https://schema.org','@type':built.kind==='region'?'Place':'CollectionPage',name:built.copy.title,description:built.copy.description,url:base+pathFor(lang)},faqSchema(built.copy),{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:crumbs}]});
}
app.get(['/:lang/help', '/:lang/help/'], (req, res) => {
  const { lang } = req.params;
  const india = isPublicLang(lang) ? undefined : regionalCopy(lang);
  if (!isPublicLang(lang) && !india) return notFound(req, res);
  const copy = india?.support || supportCopy[lang];
  const reportedProfile = reportProfile(req.query.profile);
  if(reportedProfile && req.query.reportToken!==undefined && req.query.reportToken!==reportedProfile.reportToken){
    res.set('Cache-Control','private, no-store');
    return res.status(409).type('text/plain').send(lang==='tr'?'Profil değişti. Listeyi yenileyip tekrar deneyin.':'Profile changed. Refresh the list before reporting.');
  }
  res.set('Cache-Control', 'private, no-store');
  return shell(req, res, { page: 'support', language: lang, reportedProfile, india }, {
    lang, title: copy.help + ' | Free Video Chat Live', description: copy.conduct,
    canonicalPath: supportPath(lang), noindex: req.query.profile !== undefined,
    alternates: LANGS.map(l => ({ lang: l, path: supportPath(l) })),
  });
});
app.get(['/bolge/:slug','/bolge/:slug/'],(req,res)=>renderContent('bolge',req.params.slug,req,res));
app.get(['/:lang/bolge/:slug','/:lang/bolge/:slug/'],(req,res)=>renderContent('bolge',req.params.slug,req,res,req.params.lang));
app.get(['/video-chat/:slug','/video-chat/:slug/'],(req,res)=>renderContent(countryByCode(req.params.slug)?'ulke':'niyet',req.params.slug,req,res));
app.get(['/:lang/video-chat/:slug','/:lang/video-chat/:slug/'],(req,res)=>renderContent(countryByCode(req.params.slug)?'ulke':'niyet',req.params.slug,req,res,req.params.lang));
app.get(['/','/en/','/casper','/blog/','/blog/en/','/blog/tr/','/blog/page/:page/','/blog/en/page/:page/','/blog/tr/page/:page/','/blog/:slug/','/blog/en/:slug/','/blog/tr/:slug/','/blog/bn/:slug/'],(req,res)=>{
  const path=req.path.replace(/\/$/,'')||'/';
  if(path==='/casper'){
    if(!authorized(req))return res.status(403).end();
    const initial = gallery();
    const props = {page:'admin', initial:{...initial, homeNames:panelHomeNames(initial)}};
    return shell(req,res,props,{lang:'tr',title:'CAS Ajansı · Yönetim',description:'Yönetim paneli',canonicalPath:'/casper',noindex:true});
  }
  const isHome=path==='/'||path==='/en';
  let language='ur',page='home',blogPage=1,post,slug,india;
  if(isHome){
    // Language only. Keep landing URLs and attribution unchanged.
    india=indiaHome(messengerCountry(req.ip),req.get('Accept-Language'));
    language=india?.lang || (turkishVisitor(req) ? 'tr' : 'en');
    res.vary('Accept-Language');
    res.vary('CF-IPCountry');
    res.set('Cache-Control','private, no-store');
  }else{
    const listing=/^\/blog(?:\/(en|tr))?(?:\/page\/(\d+))?$/.exec(path);
    if(listing){
      page='blog'; language=listing[1]||'ur';blogPage=listing[2]?Number(listing[2]):1;
      const max=Math.max(1,Math.ceil(blogPosts.filter(p=>(p.language||'ur')===language).length/20));
      if(listing[2]&&(!Number.isSafeInteger(blogPage)||blogPage<2||blogPage>max))return notFound(req,res,language);
    }else{
      slug=path.slice(6);post=findBlogPost(slug);
      if(!post)return notFound(req,res,/^\/blog\/(en|tr)\//.exec(path)?.[1]||detectLang(req));
      page='article';language=post.language||'ur';
    }
  }
  const t=homeCopy[language]||homeCopy.en,base=publicOrigin||'http://'+req.headers.host;
  const canonicalPath=page==='home'?'/':page==='blog'?blogPagePath(language,blogPage):'/blog/'+post.slug+'/';
  const canonical=base+canonicalPath;
  const title=(post?.title||(page==='blog'?t.blogTitle+(blogPage>1?' — '+t.page+' '+blogPage:''):(india?.support||supportCopy[language]).headline))+' | Free Video Chat Live';
  const description=post?.excerpt||(page==='blog'?t.blogDesc:(india?.support||supportCopy[language]).intro);
  const sourceGallery=gallery();
  const initial=publicGallery({home:isHome},sourceGallery);
  const preferredId=isHome ? findMiraProfile(sourceGallery.profiles)?._id : undefined;
  const previewProfile=isHome ? initial.profiles.find(profile=>profile._id===preferredId) || initial.profiles.find(profile=>profile.photo) : undefined;
  const imagePath=isHome?(previewProfile?.photo||'/favicon-32.png'):post?.image;
  const image=imagePath?new URL(imagePath,base).href:undefined;
  const alternates=page==='blog'&&blogPage===1?[...LANGS.map(lang=>({lang,path:blogPath(lang)})),{lang:'x-default',path:'/blog/en/'}]:post?.translationKey?blogPosts.filter(p=>p.translationKey===post.translationKey).map(p=>({lang:p.language,path:'/blog/'+p.slug+'/'})):undefined;
  const schema=post?{'@context':'https://schema.org','@type':'BlogPosting',headline:post.title,description:post.excerpt,datePublished:post.publishedAt,dateModified:post.modifiedAt||post.publishedAt,inLanguage:language,mainEntityOfPage:canonical,url:canonical,image,author:{'@type':'Organization',name:'Free Video Chat Live'},publisher:{'@type':'Organization',name:'Free Video Chat Live'}}:page==='blog'?{'@context':'https://schema.org','@type':'CollectionPage',name:title,description,url:canonical,inLanguage:language,isPartOf:{'@type':'WebSite',name:'Free Video Chat Live',url:base+'/'}}:{'@context':'https://schema.org','@type':'WebSite',name:'Free Video Chat Live',url:base+'/',inLanguage:language};
  const schemas=[schema];if(post)schemas.push({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:t.blog,item:base+blogPath(language)},{'@type':'ListItem',position:2,name:post.title,item:canonical}]});
  shell(req,res,{page,initial,language,slug,blogPage,india,renderedAt:isHome?Date.now():undefined},{lang:language,title,description,canonicalPath,type:post?'article':'website',image,imageAlt:previewProfile?.title||post?.imageAlt,alternates,schemas});
});
function notFound(req,res,forced){
  const prefix=/^\/(ur|en|tr)(?:\/|$)/.exec(req.path)?.[1];
  const lang=isPublicLang(forced)?forced:prefix||negotiated(req,res);
  const t=homeCopy[lang];
  const base=publicOrigin||'http://'+req.headers.host;
  const cityLabels={ur:['کراچی','لاہور','اسلام آباد'],en:['Karachi','Lahore','Islamabad'],tr:['Karachi','Lahore','Islamabad']};
  const links=[[homePath(lang),t.all],[blogPath(lang),t.blog],['/'+lang+'/video-chat/pk/',t.countryCities],...['karachi','lahore','islamabad'].map((city,i)=>['/'+lang+'/bolge/'+city+'/',cityLabels[lang][i]]),['/'+lang+'/video-chat/ladies/',topicLabel(lang,'ladies')],['/'+lang+'/video-chat/whatsapp/',topicLabel(lang,'whatsapp')]];
  res.status(404).type('html').send(`<!doctype html><html lang="${lang}" dir="${lang==='ur'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t.notFound)} | Free Video Chat Live</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="${esc(base+req.path)}"><link rel="stylesheet" href="/assets/style.css?v=${assetVersions.css}"></head><body><div class="site-page region-page"><header class="site-header"><div class="site-toolbar"><a class="site-brand" href="${homePath(lang)}" dir="ltr"><img src="/favicon.svg?v=1" width="36" height="36" alt=""><span class="site-brand-wordmark"><span>FREE VIDEO</span><span class="site-brand-tagline">CHAT <span class="site-brand-live">LIVE</span></span></span></a></div></header><h1>${esc(t.notFound)}</h1><p class="region-intro">${esc(t.missing)}</p><section class="siblings"><h2>${esc(t.popular)}</h2><ul>${links.map(([href,label])=>`<li><a href="${href}">${label}</a></li>`).join('')}</ul></section><p class="profile-back"><a href="${homePath(lang)}">← ${esc(t.home)}</a></p><footer class="site-footer"><span>Free Video Chat Live</span></footer></div></body></html>`);
}
app.use((err,req,res,next)=>{if(isBusy(err))return retry(res);console.error('Request failed',err.code||err.name);res.status(err.code==='LIMIT_FILE_SIZE'?413:500).json({error:err.code==='LIMIT_FILE_SIZE'?'Fotoğraf en fazla 6 MB olabilir.':'İşlem tamamlanamadı.'})});
app.use((req,res)=>notFound(req,res));
schedulePhotoRotation(dataDir);
const server=app.listen(port,host,()=>console.log(`Site hazır: http://${host}:${port}`));
let cleaning;
function maintainHistory(){
 if(cleaning)return;
 cleaning=new Worker(new URL('./maintenance-worker.mjs',import.meta.url),{workerData:{dataDir,today:dayKey()},execArgv:[]});
 cleaning.once('error',e=>console.error('Maintenance worker failed',e.code||e.name));
 cleaning.once('exit',code=>{if(code)console.warn('Maintenance incomplete');cleaning=null});
 cleaning.unref();
}
setTimeout(maintainHistory,30000).unref();
setInterval(maintainHistory,600000).unref();
let uploadCleanupTask=null;
function maintainUploads(){
 if(uploadCleanupTask)return uploadCleanupTask;
 uploadCleanupTask=(async()=>{try{const extra=[blogPosts,...['dist/render.mjs',...browserFiles.map(name=>'dist/'+name),'dist/style.css','server.mjs'].map(p=>readFileSync(resolve(p),'utf8'))];console.log('Upload maintenance',JSON.stringify(await cleanUploads({db,dataDir,extra})))}catch(e){console.error('Upload maintenance skipped',e.message)}})().finally(()=>{uploadCleanupTask=null});
 return uploadCleanupTask;
}
setTimeout(maintainUploads,60000).unref();
setInterval(maintainUploads,3600000).unref();
process.on('SIGTERM',()=>server.close(async()=>{await uploadCleanupTask;operations.stop();db.close();process.exit(0)}));
