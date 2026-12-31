import {setupPublication,publicationState,publicContact} from './lib/publication.mjs';
import {homeDisplayNames} from './lib/home-display-names.mjs';
import {manualProfiles} from './manual-models.mjs';
import {partitionCards,rankCards} from './lib/card-target.mjs';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import {mkdirSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import { cities } from './lib/regions.mjs';
import { anonSlug, labelFor, nameFor, ageFor, pickRegion } from './lib/autofill.mjs';
import { descTemplates } from './lib/bio-templates.mjs';
import { PUBLIC_ALIASES, PUBLIC_BIO } from './lib/public-aliases.mjs';
export const dataDir=resolve(process.env.DATA_DIR||'data');mkdirSync(dataDir,{recursive:true,mode:0o700});
export const db=new DatabaseSync(resolve(dataDir,'site.sqlite'));
db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA journal_size_limit=16777216;
CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY,kind TEXT NOT NULL,data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS home_display_names(profile_id TEXT PRIMARY KEY, name TEXT NOT NULL);
CREATE TRIGGER IF NOT EXISTS release_home_display_name AFTER DELETE ON records WHEN OLD.kind='profile'
BEGIN DELETE FROM home_display_names WHERE profile_id=OLD.id; END;
CREATE TRIGGER IF NOT EXISTS release_manual_home_name AFTER DELETE ON records WHEN OLD.kind='manual_profile'
BEGIN DELETE FROM home_display_names WHERE profile_id=OLD.id; END;
CREATE TABLE IF NOT EXISTS public_aliases(alias TEXT PRIMARY KEY, profile_id TEXT UNIQUE);
CREATE TRIGGER IF NOT EXISTS release_public_alias AFTER DELETE ON records WHEN OLD.kind='profile' BEGIN UPDATE public_aliases SET profile_id=NULL WHERE profile_id=OLD.id; END;
CREATE TABLE IF NOT EXISTS visitors(id TEXT NOT NULL,day TEXT NOT NULL,last_seen INTEGER NOT NULL,PRIMARY KEY(id,day));
CREATE TABLE IF NOT EXISTS clicks(profile_id TEXT NOT NULL,day TEXT NOT NULL,total INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(profile_id,day));
CREATE TABLE IF NOT EXISTS contact_opens(profile_id TEXT NOT NULL,open_id TEXT NOT NULL,recorded_at INTEGER NOT NULL,PRIMARY KEY(profile_id,open_id));
CREATE INDEX IF NOT EXISTS contact_opens_time ON contact_opens(recorded_at);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS attempts(ip TEXT PRIMARY KEY,count INTEGER NOT NULL,expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS visitors_day ON visitors(day);
CREATE INDEX IF NOT EXISTS visitors_recent ON visitors(last_seen,id);
CREATE INDEX IF NOT EXISTS clicks_day ON clicks(day);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires);
CREATE INDEX IF NOT EXISTS attempts_expiry ON attempts(expires);
`);
setupPublication(db);
const transientSecret=randomBytes(32);
const contact=p=>publicContact(p,get('challenge-key')||transientSecret);
for(const alias of PUBLIC_ALIASES) db.prepare('INSERT OR IGNORE INTO public_aliases(alias) VALUES(?)').run(alias);
export function publicAlias(id){
 let row=db.prepare('SELECT alias FROM public_aliases WHERE profile_id=?').get(id);
 if(!row){
  db.prepare('UPDATE public_aliases SET profile_id=? WHERE alias=(SELECT alias FROM public_aliases WHERE profile_id IS NULL ORDER BY random() LIMIT 1) AND NOT EXISTS(SELECT 1 FROM public_aliases WHERE profile_id=?)').run(id,id);
  row=db.prepare('SELECT alias FROM public_aliases WHERE profile_id=?').get(id);
 }
 if(!row){
  // Overflow remains unique and stable without reusing an active name.
  db.prepare('INSERT OR IGNORE INTO public_aliases(alias,profile_id) VALUES(?,?)').run('پروفائل '+randomBytes(6).toString('hex'),id);
  row=db.prepare('SELECT alias FROM public_aliases WHERE profile_id=?').get(id);
 }
 return row.alias;
}
function profileWithTitle(p, title){
 return {_id:p._id,title,slug:p.slug,...contact(p),order:p.order,visible:p.visible,actionType:p.actionType,bio:{ur:PUBLIC_BIO}};
}
export function publicProfile(p){
 if (p.manual) return {_id:p._id,title:p.title,...contact(p),actionType:p.actionType,visible:p.visible!==false,manual:true,order:p.order};
 return profileWithTitle(p, publicAlias(p._id));
}
export function cardSelection(profiles,includeManual=true){
 let manual=[];
 if(includeManual) {
   try { manual=manualProfiles(db,profiles); }
   catch(error){ console.error('Manual gallery unavailable',error.code||'manual-gallery'); manual=null; }
 }
 const pool=[...profiles,...(manual||[])];
 const {allowed}=publicationState(db);
 const {cards,excluded}=partitionCards(pool.filter(allowed));
 for(const p of pool)if(p.visible!==false&&!allowed(p))excluded[p._id]='Kart kapalı veya bilgiler eksik';
 return {cards,excluded,manual};
}
export function publishedCard(id){
 if(typeof id!=='string'||!id||id.length>160)return null;
 return cardSelection(gallery().profiles).cards.find(p=>p._id===id)||null;
}
export function publicGallery({ home=false,includeManual=true }={}, {settings,profiles}=gallery()) {
 const now=Date.now();
 const sums=new Map(db.prepare('SELECT profile_id,total FROM clicks WHERE day=?').all(dayKey(now)).map(r=>[r.profile_id,r.total]));
 const {cards}=cardSelection(profiles,includeManual);
 const names=homeDisplayNames(db,cards);
 const result=rankCards(cards,sums,now).map(p=>p.manual?
   {...publicProfile(p),title:names.get(p._id)}:
   home?profileWithTitle(p,names.get(p._id)):publicProfile(p));
 return {settings,profiles:result};
}
// Use the same published set for the home page, directory and intent pages.
// Manual cards inherit the configured gallery region without creating a new
// record in the source table.
export function directoryCards(){
 const {cards}=cardSelection(gallery().profiles);
 const regions=new Set(cards.filter(c=>!c.manual&&c.region).map(c=>c.region));
 const region=db.prepare("SELECT value FROM source_config WHERE key='region'").get()?.value||(regions.size===1?[...regions][0]:undefined);
 const names=homeDisplayNames(db,cards);
 const now=Date.now();
 const sums=new Map(db.prepare('SELECT profile_id,total FROM clicks WHERE day=?').all(dayKey(now)).map(r=>[r.profile_id,r.total]));
 return rankCards(cards,sums,now).map(p=>p.manual?{...p,region,title:names.get(p._id)}:p);
}
export const get=(id)=>{const r=db.prepare('SELECT data FROM records WHERE id=?').get(id);return r?JSON.parse(r.data):null};
export const put=(id,kind,value)=>{const result=db.prepare('INSERT INTO records(id,kind,data) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').run(id,kind,JSON.stringify(value));if(kind==='profile')publicAlias(id);return result};
if(!get('settings')){
 let seed;
 try{seed=JSON.parse(readFileSync(new URL('./seed.json',import.meta.url),'utf8'))}
 catch(e){
   if(e.code!=='ENOENT')throw e;
   seed={settings:{title:'Free Video Chat',subtitle:'Free Video Chat',pageTitle:'Free Video Chat',backgroundColor:'#ffffff',textColor:'#111111',frameColor:'#eeeeee',useClick:true,adImage:'',adImageRatio:1,adLink:''},profiles:[]};
 }
 db.exec('BEGIN IMMEDIATE');
 try{
   if(!get('settings')){put('settings','settings',seed.settings);for(const p of seed.profiles)put(p._id,'profile',p)}
   db.exec('COMMIT');
 }finally{if(db.isTransaction)db.exec('ROLLBACK')}
}
// Update the legacy branding in existing installations and new seed imports.
const siteSettings = get('settings');
const legacyBrandFields = ['title', 'subtitle', 'pageTitle'].filter(field =>
  typeof siteSettings[field] === 'string' && /\bhot\b/i.test(siteSettings[field])
);
if (legacyBrandFields.length) {
  for (const field of legacyBrandFields) siteSettings[field] = 'Free Video Chat';
  put('settings', 'settings', siteSettings);
}
if(!get('desc-templates'))put('desc-templates','config',descTemplates);
export function gallery(){return {settings:get('settings'),profiles:db.prepare("SELECT data FROM records WHERE kind='profile'").all().map(r=>JSON.parse(r.data)).sort((a,b)=>a.order-b.order)}}
export function dayKey(ms=Date.now()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms))}
export function previousDay(day){return new Date(Date.parse(day+'T12:00:00Z')-86400000).toISOString().slice(0,10)}
export function metrics(){const now=Date.now(),today=dayKey(now),yesterday=previousDay(today);const count=(sql,...args)=>db.prepare(sql).get(...args).n;return {today:count('SELECT COUNT(*) n FROM visitors WHERE day=?',today),yesterday:count('SELECT COUNT(*) n FROM visitors WHERE day=?',yesterday),last30Minutes:count('SELECT COUNT(DISTINCT id) n FROM visitors INDEXED BY visitors_recent WHERE last_seen>? AND last_seen<=?',now-1800000,now),activeNow:count('SELECT COUNT(DISTINCT id) n FROM visitors INDEXED BY visitors_recent WHERE last_seen>? AND last_seen<=?',now-300000,now),asOf:new Date(now).toISOString(),lastRecordedAt:(()=>{const n=db.prepare('SELECT MAX(last_seen) n FROM visitors WHERE last_seen<=?').get(now).n;return n?new Date(n).toISOString():null})()}}
export function clickStats(){const clicks=day=>Object.fromEntries(db.prepare("SELECT profile_id,total FROM clicks WHERE day=?").all(day).map(r=>[r.profile_id,r.total]));const views=day=>Object.fromEntries(db.prepare("SELECT profile_id,total FROM views WHERE day=?").all(day).map(r=>[r.profile_id,r.total]));const today=dayKey(),yesterday=previousDay(today);return {today:clicks(today),yesterday:clicks(yesterday),viewsToday:views(today),viewsYesterday:views(yesterday),asOf:new Date().toISOString()}}

export const allProfiles = () => db.prepare("SELECT data FROM records WHERE kind='profile'").all().map(r => JSON.parse(r.data));
export const bySlug = slug => allProfiles().find(p => p.slug === slug) || null;
export const byRegion = region => allProfiles().filter(p => p.region === region && p.visible !== false);
export const regionCounts = () => {
  const m = Object.fromEntries(cities.map(c => [c.slug, 0]));
  for (const p of allProfiles()) if (p.region && p.region in m) m[p.region]++;
  return m;
};

export function backfillProfiles() {
  const titleMigration = 'homepage-profile-title-casing-v1';
  const titles = get(titleMigration) ? null : new Map([['mira','Mira'],['NARİN','Narin']]);
  const rows = db.prepare("SELECT id,data FROM records WHERE kind='profile'").all();
  const current = rows.map(r => JSON.parse(r.data));
  for (const r of rows) {
    const p = JSON.parse(r.data);
    let dirty = false;
    const title = titles?.get(p.title);
    if (title) { p.title = title; dirty = true; }
    if (!p.anon || !p.slug) { p.slug = anonSlug(r.id); p.anon = true; dirty = true; }
    if (!p.label) { p.label = labelFor(r.id); dirty = true; }
    if (!p.name) { p.name = nameFor(r.id); dirty = true; }
    if (!p.age) { p.age = ageFor(r.id); dirty = true; }
    if (!p.region) { p.region = pickRegion(current); dirty = true; }
    if (dirty) put(r.id, 'profile', p);
    publicAlias(r.id);
  }
  if(titles)put(titleMigration,'config',true);
}
