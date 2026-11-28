import {setupUploadMaintenance,cleanUploads,protectUpload} from './upload-maintenance.mjs';
import {setupMaintenance,compactHistory} from './maintenance.mjs';
import {setupTraffic,recordSource,sourceReport} from './traffic.mjs';
import express from 'express';
import compression from 'compression';
import multer from 'multer';
import sharp from 'sharp';
import {randomBytes,createHash,scrypt,timingSafeEqual,createHmac} from 'node:crypto';
import {promisify} from 'node:util';
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {db,get,put,gallery,dayKey,metrics,clickStats,dataDir,allProfiles,bySlug,byRegion,regionCounts,backfillProfiles} from './storage.mjs';
import {render,findBlogPost,blogPosts,profileDestination} from './dist/render.mjs';
import {cities,cityBySlug,countryByCode,citiesOf,countries,cityName} from './lib/regions.mjs';
import {bioFor,anonSlug,labelFor,nameFor,ageFor,pickRegion} from './lib/autofill.mjs';
import {pageCopy,INTENTS} from './lib/page-copy.mjs';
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
const assetVersions={css:hash(readFileSync(resolve('dist/style.css'))).slice(0,12),js:hash(readFileSync(resolve('dist/client.js'))).slice(0,12)};
let key=get('challenge-key');if(!key){key=randomBytes(32).toString('hex');put('challenge-key','private',key)}
const sign=v=>createHmac('sha256',key).update(v).digest('hex');
const safeEqual=(a,b)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)};
db.exec("CREATE TABLE IF NOT EXISTS views(profile_id TEXT NOT NULL,day TEXT NOT NULL,total INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(profile_id,day));CREATE INDEX IF NOT EXISTS views_day ON views(day);");
app.disable('x-powered-by');app.set('trust proxy','loopback');app.use(compression({threshold:1024}));
app.use((req,res,next)=>{res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY'});if(req.path.startsWith('/casper')||req.path.startsWith('/api/'))res.set('Cache-Control','no-store');if(req.path.startsWith('/casper')||req.path.startsWith('/api/casper'))res.set('X-Robots-Tag','noindex, nofollow');next()});
app.use((req,res,next)=>{if(publicOrigin&&req.hostname.toLowerCase()==='www.'+new URL(publicOrigin).hostname.toLowerCase())return res.redirect(301,publicOrigin+req.originalUrl);next()});
app.use(express.json({limit:'32kb'}));
const LANGS=['ur','en','tr','bn'];
function detectLang(req){
  const c=/cas_lang=([a-z]{2})/.exec(req.headers.cookie||'')?.[1];
  if(c&&LANGS.includes(c))return c;
  const raw=(req.headers['accept-language']||'').toLowerCase();
  for(const part of raw.split(',')){const tag=part.trim().slice(0,2);if(LANGS.includes(tag))return tag;}
  return 'ur';
}
app.use((req,res,next)=>{if(!/cas_lang=[a-z]{2}/.test(req.headers.cookie||''))res.cookie('cas_lang',detectLang(req),{httpOnly:false,sameSite:'lax',path:'/',maxAge:31536000000});next()});
for(const name of ['favicon.svg','favicon.ico','favicon-32.png','apple-touch-icon.png']) app.get('/'+name,(_req,res)=>res.sendFile(resolve('public',name),{maxAge:'1d'}));
app.use('/assets',express.static(resolve('dist'),{index:false,maxAge:'1h'}));
app.use('/blog-assets',express.static(resolve('public/blog-assets'),{index:false,maxAge:'1y',immutable:true}));
app.get('/model-offline-placeholder.webp',(_req,res)=>res.sendFile(resolve('public/model-offline-placeholder.webp')));
app.use('/images',express.static(resolve('public/images'),{index:false,maxAge:'1d'}));
app.use('/uploads',express.static(uploadDir,{index:false,maxAge:'1d',setHeaders(res){res.set('Content-Security-Policy',"default-src 'none'; sandbox")}}));
function cookie(req){return req.headers.cookie?.split(';').map(v=>v.trim()).find(v=>v.startsWith('cas_admin='))?.slice(10)||''}
function authorized(req){const token=cookie(req);if(!/^[a-f0-9]{64}$/.test(token))return false;return !!db.prepare('SELECT token FROM sessions WHERE token=? AND expires>?').get(hash(token),Date.now())}
function auth(req,res,next){if(!authorized(req))return res.status(401).json({error:'Tekrar giriş yapın.'});next()}
function origin(req,res,next){const expected=publicOrigin||`http://${req.headers.host}`;if(req.get('origin')!==expected)return res.status(403).json({error:'İstek doğrulanamadı.'});next()}
function challenge(){const a=1+Math.floor(Math.random()*9),b=1+Math.floor(Math.random()*9);const payload=Buffer.from(JSON.stringify({a,b,expires:Date.now()+300000,nonce:randomBytes(12).toString('hex')})).toString('base64url');return {question:`${a} + ${b} = ?`,token:payload+'.'+sign(payload)}}
app.get('/api/gallery',(_req,res)=>res.json(gallery()));
app.post('/api/visitor',origin,(req,res)=>{const id=req.body.visitorId;if(typeof id!=='string'||!/^[a-f0-9-]{36}$/i.test(id))return res.status(400).json({error:'Kimlik geçersiz.'});db.prepare('INSERT INTO visitors(id,day,last_seen) VALUES(?,?,?) ON CONFLICT(id,day) DO UPDATE SET last_seen=excluded.last_seen').run(id,dayKey(),Date.now());if(req.body.acquisition)recordSource(db,id,dayKey(),req.body.acquisition);res.json({ok:true})});
app.post('/api/profile-click',origin,(req,res)=>{const p=get(String(req.body.profileId));if(!p||p.visible!==true||!p.link)return res.status(400).json({error:'Profil bulunamadı.'});db.prepare('INSERT INTO clicks(profile_id,day,total) VALUES(?,?,1) ON CONFLICT(profile_id,day) DO UPDATE SET total=total+1').run(p._id,dayKey());res.json({ok:true})});
app.post('/api/casper/login',origin,async(req,res)=>{const ip=req.ip,now=Date.now();let a=db.prepare('SELECT * FROM attempts WHERE ip=?').get(ip);if(!a||a.expires<now){db.prepare('INSERT INTO attempts(ip,count,expires) VALUES(?,1,?) ON CONFLICT(ip) DO UPDATE SET count=1,expires=excluded.expires').run(ip,now+600000)}else{if(a.count>=8)return res.status(429).json({error:'10 dakika sonra tekrar deneyin.'});db.prepare('UPDATE attempts SET count=count+1 WHERE ip=?').run(ip)}
try{const {username,password,botToken,botAnswer,website}=req.body;if(typeof password!=='string'||password.length>128||typeof username!=='string'||username.length>64||website)throw Error();if(typeof botToken!=='string'||botToken.length>1000)throw Error();const [payload,sig]=botToken.split('.');if(!sig||!safeEqual(sign(payload),sig))throw Error();const c=JSON.parse(Buffer.from(payload,'base64url').toString());if(c.expires<now||c.expires>now+300000||String(c.a+c.b)!==String(botAnswer))throw Error();const cfg=get('auth');if(!cfg)return res.status(503).json({error:'Yönetici hesabı henüz kurulmadı.'});const derived=await promisify(scrypt)(password,cfg.salt,64);if(username!==cfg.username||!safeEqual(derived.toString('hex'),cfg.hash))throw Error();const token=randomBytes(32).toString('hex');db.prepare('INSERT INTO sessions VALUES(?,?)').run(hash(token),now+2592000000);res.cookie('cas_admin',token,{httpOnly:true,secure:publicOrigin?.startsWith('https:')||false,sameSite:'lax',path:'/',maxAge:2592000000});res.json({ok:true})}catch{res.status(401).json({error:'Giriş bilgileri veya doğrulama hatalı.'})}});
app.post('/api/casper/logout',origin,(req,res)=>{db.prepare('DELETE FROM sessions WHERE token=?').run(hash(cookie(req)));res.clearCookie('cas_admin',{path:'/'});res.json({ok:true})});
const string=(v,max=200)=>{if(typeof v!=='string'||v.length>max)throw Error('Alan uzunluğunu kontrol edin.');return v.trim()};
const photo=v=>{v=string(v,2048);if(v&&!/^\/(uploads|images)\/[a-zA-Z0-9_./-]+$/.test(v))throw Error('Yüklenen fotoğrafı seçin.');if(v.includes('..'))throw Error('Fotoğraf yolu geçersiz.');if(v.startsWith('/uploads/'))protectUpload(db,v);return v};
app.post('/api/casper/manage',origin,auth,(req,res)=>{try{const b=req.body;if(b.action==='trafficSources')return res.json(sourceReport(db,b.range,dayKey()));if(b.action==='metrics')return res.json(metrics());if(b.action==='clickStats')return res.json(clickStats());if(b.action==='settings'){const s={...get('settings')};for(const f of ['title','subtitle','pageTitle']){s[f]=string(b[f]);if(!s[f])throw Error('Başlık boş olamaz.')}for(const f of ['backgroundColor','textColor','frameColor']){if(!/^#[a-f\d]{6}$/i.test(b[f]))throw Error('Renk geçersiz.');s[f]=b[f]}if(typeof b.useClick!=='boolean')throw Error('Seçim geçersiz.');s.useClick=b.useClick;s.adImage=photo(b.adImage||'');s.adImageRatio=Number(b.adImageRatio);if(!Number.isFinite(s.adImageRatio)||s.adImageRatio<.1||s.adImageRatio>10)throw Error('Görsel oranı geçersiz.');s.adLink=profileDestination(string(b.adLink||'',2048));put('settings','settings',s);return res.json({ok:true})}
if(b.action==='add'){if(!['click','whatsapp'].includes(b.actionType))throw Error('Kart seçeneği geçersiz.');const id=crypto.randomUUID(),all=allProfiles();put(id,'profile',{_id:id,title:'Yeni profil',slug:anonSlug(id),anon:true,label:labelFor(id),name:nameFor(id),age:ageFor(id),photo:'',link:'',order:Date.now(),visible:true,actionType:b.actionType,region:pickRegion(all)});return res.json({ok:true,id})}
if(typeof b.id!=='string'||!get(b.id)||!gallery().profiles.some(p=>p._id===b.id))return res.status(404).json({error:'Profil bulunamadı.'});if(b.action==='delete'){db.prepare("DELETE FROM records WHERE id=? AND kind='profile'").run(b.id);return res.json({ok:true})}if(b.action!=='save')throw Error('İşlem geçersiz.');if(!['click','whatsapp'].includes(b.actionType)||typeof b.visible!=='boolean'||!Number.isFinite(b.order)||b.order<0||b.order>1e15)throw Error('Profil bilgileri geçersiz.');const old=get(b.id),title=string(b.title,150);put(b.id,'profile',{...old,title,slug:old.slug||anonSlug(b.id),photo:photo(b.photo),link:profileDestination(string(b.link,2048)),order:b.order,visible:b.visible,actionType:b.actionType});res.json({ok:true})}catch(e){res.status(400).json({error:e.message})}});
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:6*1024*1024,files:1,fields:0}});
app.post('/api/casper/upload',origin,auth,upload.single('photo'),async(req,res,next)=>{try{if(!req.file)throw Error('Fotoğraf seçin.');const buffer=await sharp(req.file.buffer,{limitInputPixels:40000000,animated:false}).rotate().resize(1600,1600,{fit:'inside',withoutEnlargement:true}).webp({quality:85}).toBuffer();const name=hash(buffer)+'.webp';if(!existsSync(resolve(uploadDir,name)))writeFileSync(resolve(uploadDir,name),buffer,{mode:0o640,flag:'wx'});protectUpload(db,'/uploads/'+name);res.json({url:'/uploads/'+name})}catch{res.status(400).json({error:'JPG, PNG veya WebP fotoğraf seçin.'})}});
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
app.use((req,res,next)=>{const legacy={'/blog/student-study-routine-pakistan':'/blog/profile-se-raabta-safety-guide/','/blog/healthy-screen-bedtime-routine':'/blog/mobile-video-chat-troubleshooting/'};const old=legacy[req.path.replace(/\/$/,'')];if(old)return res.redirect(301,old);if(/^\/blog(?:\/(?:en|tr|bn))?$/.test(req.path))return res.redirect(301,req.path+'/');if(/^\/blog\/(?:(?:en|tr|bn)\/)?[^/]+$/.test(req.path)&&!req.path.endsWith('/'))return res.redirect(301,req.path+'/'+(req.url.includes('?')?req.url.slice(req.url.indexOf('?')):''));next()});
app.get('/robots.txt',(req,res)=>res.type('text').send(`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /casper\nSitemap: ${publicOrigin||'http://'+req.headers.host}/sitemap.xml\n`));
function pageUrls(){
  const urls=['/','/blog/','/blog/en/','/blog/tr/','/blog/bn/',...blogPosts.map(p=>'/blog/'+p.slug+'/')];
  for(const p of allProfiles()) if(p.photo&&p.slug) urls.push('/p/'+p.slug);
  for(const l of LANGS) for(const c of cities) urls.push('/'+l+'/bolge/'+c.slug+'/');
  for(const l of LANGS){for(const c of countries) urls.push('/'+l+'/video-chat/'+c.code+'/');for(const i of INTENTS) urls.push('/'+l+'/video-chat/'+i+'/')}
  return [...new Set(urls)];
}
app.get('/sitemap.xml',(req,res)=>{const base=publicOrigin||'http://'+req.headers.host;res.type('xml').send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pageUrls().map(p=>`<url><loc>${esc(base+p)}</loc></url>`).join('')+'</urlset>')});
function shell(req,res,props,meta){
  const base=publicOrigin||'http://'+req.headers.host;
  const canonical=base+meta.canonicalPath;
  const lang=meta.lang||'en';
  const serialized=JSON.stringify(props).replace(/</g,'\\u003c');
  const ld=(meta.schemas||[]).map(s=>`<script type="application/ld+json">${JSON.stringify(s).replace(/</g,'\\u003c')}</script>`).join('');
  const alternates=meta.alternates?meta.alternates.map(a=>`<link rel="alternate" hreflang="${a.lang}" href="${esc(base+a.path)}">`).join(''):'';
  res.type('html').send(`<!doctype html><html lang="${lang}" dir="${lang==='ur'?'rtl':'ltr'}"><head><meta charset="utf-8"><link rel="icon" href="/favicon.ico?v=1" sizes="16x16 32x32 48x48"><link rel="icon" type="image/svg+xml" href="/favicon.svg?v=1" sizes="any"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=1" sizes="180x180"><meta name="theme-color" content="#111318"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(meta.title)}</title><meta name="description" content="${esc(meta.description)}"><link rel="canonical" href="${esc(canonical)}"><meta property="og:locale" content="${{en:'en_US',ur:'ur_PK',tr:'tr_TR',bn:'bn_BD'}[lang]}"><meta property="og:type" content="${meta.type||'website'}"><meta property="og:site_name" content="Free Video Chat Live"><meta property="og:title" content="${esc(meta.title)}"><meta property="og:description" content="${esc(meta.description)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(meta.image||base+'/blog-assets/conversation-v3-1200.webp')}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(meta.title)}"><meta name="twitter:description" content="${esc(meta.description)}"><meta name="robots" content="${meta.noindex?'noindex,follow':'max-image-preview:large'}"><link rel="stylesheet" href="/assets/style.css?v=${assetVersions.css}">${ld}${alternates}</head><body><div id="app">${render(props)}</div><script id="initial-data" type="application/json">${serialized}</script><script type="module" src="/assets/client.js?v=${assetVersions.js}"></script></body></html>`);
}
const profileView=p=>{const city=cityBySlug(p.region);const names={en:cityName(city,'en'),ur:cityName(city,'ur'),tr:cityName(city,'tr'),bn:cityName(city,'bn')};return {...p,cityName:names.en,bio:{en:bioFor('en',{...p,cityName:names.en}),ur:bioFor('ur',{...p,cityName:names.ur}),tr:bioFor('tr',{...p,cityName:names.tr}),bn:bioFor('bn',{...p,cityName:names.bn})}}};
app.get(['/p/:slug','/p/:slug/'],(req,res)=>{const p=bySlug(req.params.slug);if(!p||p.visible===false)return res.status(404).send('Profil bulunamadı.');const lang=detectLang(req);db.prepare('INSERT INTO views(profile_id,day,total) VALUES(?,?,1) ON CONFLICT(profile_id,day) DO UPDATE SET total=total+1').run(p._id,dayKey());const city=cityBySlug(p.region),view=profileView(p),title=`${p.name||p.label||'Model'}${p.age?', '+p.age:''}`,copy=pageCopy('profile',lang,{title,city:city?cityName(city,lang):''});shell(req,res,{page:'profile',initial:gallery(),profile:view,lang,city:city?{slug:city.slug,country:city.country,name:cityName(city,lang)}:null},{lang,title:copy.title,description:copy.description,canonicalPath:'/p/'+p.slug,image:p.photo?publicOrigin+encodeURI(p.photo):undefined,type:'profile',noindex:!p.photo,schemas:[{'@context':'https://schema.org','@type':'Person',name:p.name||p.label||'Model',image:p.photo?publicOrigin+encodeURI(p.photo):undefined,description:view.bio[lang],address:{'@type':'PostalAddress',addressLocality:city?cityName(city,lang):undefined,addressCountry:city?.country?.toUpperCase()},url:publicOrigin+'/p/'+p.slug}]})});
function contentPage(kind,slug,lang){
  if(kind==='bolge'){
    const c=cityBySlug(slug);if(!c)return null;
    const copy=pageCopy('city',lang,{city:cityName(c,lang),country:countryByCode(c.country)?.name?.[lang]||''});
    return {kind:'region',copy,payload:{city:{slug:c.slug,name:cityName(c,lang),country:c.country,countryName:countryByCode(c.country)?.name?.[lang]||''},profiles:byRegion(c.slug).map(profileView),siblings:citiesOf(c.country).filter(x=>x.slug!==c.slug).map(x=>({slug:x.slug,name:cityName(x,lang)}))}};
  }
  if(kind==='ulke'){
    const c=countryByCode(slug);if(!c)return null;
    const copy=pageCopy('country',lang,{country:c.name[lang]});
    return {kind:'country',copy,payload:{country:{code:c.code,name:c.name[lang]},cities:citiesOf(c.code).map(x=>({slug:x.slug,name:cityName(x,lang),count:regionCounts()[x.slug]})),profiles:allProfiles().filter(p=>citiesOf(c.code).some(x=>x.slug===p.region)&&p.visible!==false).map(profileView)}};
  }
  if(INTENTS.includes(slug)){
    const copy=pageCopy('intent',lang,{slug});
    return {kind:'intent',copy,payload:{intent:slug,profiles:allProfiles().filter(p=>p.visible!==false).map(profileView)}};
  }
  return null;
}
function renderContent(kind,slug,req,res,forced){
  const lang=forced&&LANGS.includes(forced)?forced:detectLang(req);
  const built=contentPage(kind,slug,lang);if(!built)return res.status(404).send('Sayfa bulunamadı.');
  const seg=built.kind==='region'?'bolge':'video-chat';
  const pathFor=l=>'/'+l+'/'+seg+'/'+slug+'/';
  shell(req,res,{page:built.kind,initial:gallery(),lang,...built.payload,copy:built.copy},{lang,title:built.copy.title,description:built.copy.description,canonicalPath:pathFor(lang),type:'website',alternates:LANGS.map(l=>({lang:l,path:pathFor(l)})),schemas:[{'@context':'https://schema.org','@type':built.kind==='region'?'Place':'CollectionPage',name:built.copy.title,description:built.copy.description,url:publicOrigin+pathFor(lang)}]});
}
app.get(['/bolge/:slug','/bolge/:slug/'],(req,res)=>renderContent('bolge',req.params.slug,req,res));
app.get(['/:lang/bolge/:slug','/:lang/bolge/:slug/'],(req,res)=>renderContent('bolge',req.params.slug,req,res,req.params.lang));
app.get(['/video-chat/:slug','/video-chat/:slug/'],(req,res)=>renderContent(countryByCode(req.params.slug)?'ulke':'niyet',req.params.slug,req,res));
app.get(['/:lang/video-chat/:slug','/:lang/video-chat/:slug/'],(req,res)=>renderContent(countryByCode(req.params.slug)?'ulke':'niyet',req.params.slug,req,res,req.params.lang));
app.get(['/','/casper','/blog','/blog/','/blog/en','/blog/en/','/blog/tr','/blog/tr/','/blog/bn','/blog/bn/','/blog/:slug','/blog/en/:slug','/blog/tr/:slug','/blog/bn/:slug'],(req,res)=>{const data=gallery(),url=new URL(req.originalUrl,'http://local'),path=url.pathname.replace(/\/$/,'')||'/';let props={page:'home',initial:data},post;const language=/^\/blog\/(en|tr|bn)(?:\/|$)/.exec(path)?.[1]||'ur';if(path==='/casper')props=authorized(req)?{page:'admin',initial:data}:{page:'login',challenge:challenge()};else if(['/blog','/blog/en','/blog/tr','/blog/bn'].includes(path))props={...props,page:'blog',language};else if(path.startsWith('/blog/')){const slug=path.slice(6);post=findBlogPost(slug);if(!post)return res.status(404).send('Yazı bulunamadı.');props={...props,page:'article',slug,language}}
const base=publicOrigin||'http://'+req.headers.host;const canonicalPath=path==='/'?'/':path.startsWith('/blog')?path+'/':path;const canonical=base+canonicalPath;const localTitles={tr:'Günlük Yaşam ve Teknoloji Rehberleri',bn:'দৈনন্দিন জীবন ও প্রযুক্তির নির্দেশিকা'};const localDescriptions={tr:'Telefon, bilgisayar, dosya düzeni, öğrenme ve günlük dijital işler için örneklerle hazırlanmış Türkçe rehberler.',bn:'ফোন, পড়াশোনা, নথি তৈরি ও দৈনন্দিন ডিজিটাল কাজের জন্য উদাহরণসহ সহজ বাংলা নির্দেশিকা।'};const title=post?post.title+' | Free Video Chat Live':path==='/casper'?'CAS Ajansı · Yönetim':props.page==='blog'?(localTitles[language]?localTitles[language]+' | Free Video Chat Live':language==='en'?'Practical Technology & Everyday Guides | Free Video Chat Live':'روزمرہ زندگی اور ٹیکنالوجی کی رہنمائی | Free Video Chat Live'):'Free Video Chat Live | Free Video Chat in Pakistan, Bangladesh and India';const desc=post?.excerpt||(props.page==='blog'?(localDescriptions[language]|| (language==='en'?'Practical guides to research, audio, reading, everyday technology and online communication, with examples and useful next steps.':'پڑھائی، سفر، فون، تصاویر اور روزمرہ ڈیجیٹل کاموں کے لیے مثالوں کے ساتھ آسان اردو رہنمائی۔')):'Free video chat with listed profiles in Pakistan, Bangladesh and India. No registration, no app. Pick a profile and continue on WhatsApp.');const socialImage=post?.image?new URL(post.image,base).href:base+'/blog-assets/conversation-v3-1200.webp';const serialized=JSON.stringify(props).replace(/</g,'\\u003c');const schema=post?{'@context':'https://schema.org','@type':'BlogPosting',headline:post.title,description:post.excerpt,datePublished:post.publishedAt,inLanguage:language,mainEntityOfPage:canonical,url:canonical,image:post.image?new URL(post.image,base).href:undefined}:props.page==='blog'?{'@context':'https://schema.org','@type':'CollectionPage',name:title,description:desc,url:canonical,inLanguage:language,isPartOf:{'@type':'WebSite',name:'Free Video Chat Live',url:base+'/'}}:{'@context':'https://schema.org','@type':'WebSite',name:'Free Video Chat Live',url:base+'/',inLanguage:['en','ur','tr','bn']};const ld=`<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>${post?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:({en:'Blog',tr:'Blog',bn:'ব্লগ',ur:'بلاگ'})[language],item:base+(language==='ur'?'/blog/':'/blog/'+language+'/')},{'@type':'ListItem',position:2,name:post.title,item:canonical}]}).replace(/</g,'\\u003c')}</script>`:''}`;const alternates=props.page==='blog'?['en','ur','tr','bn'].map(lang=>`<link rel="alternate" hreflang="${lang}" href="${esc(base+(lang==='ur'?'/blog/':'/blog/'+lang+'/'))}">`).join(''):post?.translationKey?blogPosts.filter(p=>p.translationKey===post.translationKey).map(p=>`<link rel="alternate" hreflang="${p.language}" href="${esc(base+'/blog/'+p.slug+'/')}">`).join(''):'';res.type('html').send(`<!doctype html><html lang="${props.page==='article'||props.page==='blog'?language:'en'}"><head><meta charset="utf-8"><link rel="icon" href="/favicon.ico?v=1" sizes="16x16 32x32 48x48"><link rel="icon" type="image/svg+xml" href="/favicon.svg?v=1" sizes="any"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=1" sizes="180x180"><meta name="theme-color" content="#111318"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(canonical)}"><meta property="og:locale" content="${({en:'en_US',ur:'ur_PK',tr:'tr_TR',bn:'bn_BD'})[props.page==='article'||props.page==='blog'?language:'en']}"><meta property="og:type" content="${post?'article':'website'}"><meta property="og:site_name" content="Free Video Chat Live"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(socialImage)}">${post?.imageAlt?`<meta property="og:image:alt" content="${esc(post.imageAlt)}"><meta name="twitter:image:alt" content="${esc(post.imageAlt)}">`:''}<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(socialImage)}">${path==='/casper'?'<meta name="robots" content="noindex,nofollow">':'<meta name="robots" content="max-image-preview:large">'}<link rel="stylesheet" href="/assets/style.css?v=${assetVersions.css}">${ld}${alternates}</head><body><div id="app">${render(props)}</div><script id="initial-data" type="application/json">${serialized}</script><script type="module" src="/assets/client.js?v=${assetVersions.js}"></script></body></html>`) });
app.use((err,req,res,next)=>{console.error('Request failed',err.message);res.status(err.code==='LIMIT_FILE_SIZE'?413:500).json({error:err.code==='LIMIT_FILE_SIZE'?'Fotoğraf en fazla 6 MB olabilir.':'İşlem tamamlanamadı.'})});
app.use((_req,res)=>res.status(404).send('Sayfa bulunamadı.'));
const server=app.listen(port,host,()=>console.log(`Site hazır: http://${host}:${port}`));
setInterval(()=>{const now=Date.now();db.prepare('DELETE FROM sessions WHERE expires<?').run(now);db.prepare('DELETE FROM attempts WHERE expires<?').run(now)},3600000).unref();
setInterval(()=>{try{compactHistory(db,dayKey())}catch(e){console.error('History maintenance failed',e.message)}},3600000).unref();
let uploadCleanupTask=null;
function maintainUploads(){
 if(uploadCleanupTask)return uploadCleanupTask;
 uploadCleanupTask=(async()=>{try{const extra=[blogPosts,...['dist/render.mjs','dist/client.js','dist/style.css','server.mjs'].map(p=>readFileSync(resolve(p),'utf8'))];console.log('Upload maintenance',JSON.stringify(await cleanUploads({db,dataDir,extra})))}catch(e){console.error('Upload maintenance skipped',e.message)}})().finally(()=>{uploadCleanupTask=null});
 return uploadCleanupTask;
}
setTimeout(maintainUploads,60000).unref();
setInterval(maintainUploads,3600000).unref();
process.on('SIGTERM',()=>server.close(async()=>{await uploadCleanupTask;db.close();process.exit(0)}));
