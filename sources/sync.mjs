import {mkdirSync,writeFileSync,existsSync,rmSync,readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {db} from './db.mjs';
import {listCity,detail,close} from './escortnews.mjs';

const dataDir=resolve(process.env.DATA_DIR||'data');
const lock=resolve(dataDir,'.source-sync-lock');
if(existsSync(lock)){
  const pid=Number(readFileSync(lock,'utf8'));let alive=false;
  try{process.kill(pid,0);alive=true}catch{}
  if(alive){console.log('senkron zaten çalışıyor');process.exit(0)}
  rmSync(lock);
}
mkdirSync(dirname(lock),{recursive:true});writeFileSync(lock,String(process.pid));
const done=()=>{try{rmSync(lock)}catch{}}
process.on('exit',done);process.on('SIGINT',()=>{done();process.exit(130)});
process.on('SIGTERM',()=>{done();process.exit(143)});
process.on('SIGHUP',()=>{done();process.exit(129)});

for(const [c,d] of [['last_band','INTEGER DEFAULT 0'],['clicks_at_entry','INTEGER DEFAULT 0']]){
  try{db.exec(`ALTER TABLE source_profiles ADD COLUMN ${c} ${d}`)}catch{}
}

const cfg=k=>db.prepare('SELECT value FROM source_config WHERE key=?').get(k)?.value;
const setCfg=(k,v)=>db.prepare('INSERT INTO source_config(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(k,String(v));
const CITY=cfg('city_url')||'https://escortnews.eu/tr/escorts/Cyprus/Kyrenia.html';
const BAND=Number(cfg('band')||20);
const MAXSWAP=Number(cfg('max_swap')||10);
const REMOVE_AFTER_MS = 24 * 60 * 60 * 1000;
import {notify} from './notify.mjs';
const REGION=cfg('region')||'karachi';

const putRec=db.prepare('INSERT INTO records(id,kind,data) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data');
const getRec=id=>{const r=db.prepare('SELECT data FROM records WHERE id=?').get(id);return r?JSON.parse(r.data):null};
const saveRec=p=>putRec.run(p._id,'profile',JSON.stringify(p));
const EVENT_KEEP=7*86400000;
db.exec(`CREATE TABLE IF NOT EXISTS source_notification_queue(
  id INTEGER PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL, detail TEXT
)`);
const logEvent=(id,kind,name,detail)=>{
  db.exec('SAVEPOINT source_event');
  try {
    const event = db.prepare('INSERT INTO source_changes(escort_id,kind,detail,created_at) VALUES(?,?,?,?)')
      .run(id,kind,detail||null,Date.now());
    db.prepare('INSERT INTO source_notification_queue(id,kind,name,detail) VALUES(?,?,?,?)')
      .run(event.lastInsertRowid,kind,name||id,detail||null);
    db.exec('RELEASE source_event');
  } catch (error) {
    db.exec('ROLLBACK TO source_event; RELEASE source_event');
    throw error;
  }
};

function borrow(pid){
  const row=db.prepare('SELECT id,file FROM photo_pool WHERE in_use=0 AND id NOT IN (SELECT photo_id FROM photo_history WHERE profile_id=?) ORDER BY last_used_at ASC, random() LIMIT 1').get(pid);
  if(!row)return null;
  db.prepare('UPDATE photo_pool SET in_use=1,profile_id=?,last_used_at=? WHERE id=?').run(pid,Date.now(),row.id);
  db.prepare('INSERT OR IGNORE INTO photo_history(profile_id,photo_id,used_at) VALUES(?,?,?)').run(pid,row.id,Date.now());
  return row.file;
}
function giveBack(photoId){if(photoId)db.prepare('UPDATE photo_pool SET in_use=0,profile_id=NULL WHERE id=?').run(photoId)}
const linkFor=phone=>'https://api.whatsapp.com/send?phone='+String(phone).replace(/\D/g,'');

function ensureProfile(row){
  const id=row.profile_id;
  if(id){const p=getRec(id);if(p){if(p.visible===false&&!row.locked){p.visible=true;saveRec(p)}return id}}
  if(!row.name||!row.phone)return null;
  const file=borrow(row.escort_id);
  if(!file)return null;
  const rec={_id:'src'+row.escort_id,title:row.name,slug:'e'+row.escort_id,anon:true,label:'Girne',name:row.name,age:row.age||null,
    photo:'/images/pool/t/'+file,link:linkFor(row.phone),order:Date.now(),visible:!row.locked,actionType:'whatsapp',region:REGION};
  saveRec(rec);
  db.prepare('UPDATE source_profiles SET profile_id=?,photo_id=(SELECT id FROM photo_pool WHERE file=?) WHERE escort_id=?').run(rec._id,file,row.escort_id);
  return rec._id;
}

function applyDetail(row){
  return detail(row.detail_url).then(d=>{
    if(!d)return;
    const phone=(d.whatsapp||d.phone||'').replace(/\D/g,'')||row.phone||null;
    const name=d.name||row.name;
    if (name===row.name && phone===row.phone && (d.changed||null)===row.content_hash && !d.age) return;
    if(row.name&&d.name&&row.name!==d.name)logEvent(row.escort_id,'name',row.name,row.name+' -> '+d.name);
    if(row.phone && row.phone!==phone)logEvent(row.escort_id,'phone',row.name,(row.phone||'yok')+' -> '+(phone||'yok'));
    if (name!==row.name || phone!==row.phone || (d.changed||null)!==row.content_hash) db.prepare('UPDATE source_profiles SET name=?,phone=?,content_hash=? WHERE escort_id=?')
      .run(d.name||row.name,phone,d.changed||null,row.escort_id);
    row.name=d.name||row.name;row.phone=phone;
    const id=row.profile_id;
    if(id){const p=getRec(id);if(p){const original=JSON.stringify(p);p.title=row.name;p.name=row.name;p.age=d.age||p.age;p.link=phone?linkFor(phone):'';if(JSON.stringify(p)!==original)saveRec(p)}}
  });
}

let fails=Number(cfg('listing_fails')||0);
let listing=[];
for(let attempt=1;attempt<=3&&!listing.length;attempt++){
  try{listing=await listCity(CITY)}catch(e){console.log('liste hatası',attempt,String(e?.message||e).slice(0,140))}
  if(!listing.length){console.log('liste alınamadı, deneme',attempt);if(attempt<3)await new Promise(r=>setTimeout(r,attempt*30000))}
}
console.log('liste:',listing.length);
if(!listing.length){
  fails++;setCfg('listing_fails',String(fails));
  setCfg('last_run',Date.now()+':0');
  console.log('liste alınamadı, üst üste',fails,'durum korunuyor');
  if(fails===3)await notify('UYARI: escortnews listesi 3 kez üst üste çekilemedi. Sync takıldı. Sunucuda: systemctl restart free-video-sync.service');
  await close();process.exit(0)
}
setCfg('last_run',Date.now()+':'+listing.length);
if(fails){setCfg('listing_fails','0');if(fails>=3)await notify('Sync düzeldi, liste yeniden çekiliyor.')}

const now=Date.now(),seen=new Set();
for(const card of listing){
  seen.add(card.escortId);
  let row=db.prepare('SELECT * FROM source_profiles WHERE escort_id=?').get(card.escortId);
  if(!row){
    db.prepare('INSERT INTO source_profiles(escort_id,city,detail_url,thumb_hash,first_seen,last_seen,band_entered_at) VALUES(?,?,?,?,?,?,?)')
      .run(card.escortId,'Girne',card.detailUrl,card.thumbHash,now,now,now);
    row=db.prepare('SELECT * FROM source_profiles WHERE escort_id=?').get(card.escortId);
    await applyDetail(row);
    logEvent(card.escortId,'new',row.name,null);
    ensureProfile(row);
    continue;
  }
  if(row.missing_since)logEvent(card.escortId,'back',row.name,null);
  db.prepare('UPDATE source_profiles SET last_seen=?,missing_since=NULL,auto_hidden=0,detail_url=? WHERE escort_id=?').run(now,card.detailUrl,card.escortId);
  if(row.thumb_hash!==card.thumbHash){
    db.prepare('UPDATE source_profiles SET thumb_hash=? WHERE escort_id=?').run(card.thumbHash,card.escortId);
  }
  // A listing can change its phone or name without changing its thumbnail.
  if(!row.locked)await applyDetail(row);
  ensureProfile(row);
}

for(const row of db.prepare('SELECT * FROM source_profiles').all()){
  if(seen.has(row.escort_id)||row.missing_since)continue;
  db.prepare('UPDATE source_profiles SET missing_since=? WHERE escort_id=?').run(now,row.escort_id);
}
// Keep source history for the seven-day report and for recognizing a returning listing.
const expired = db.prepare(`SELECT escort_id,profile_id,name FROM source_profiles
  WHERE missing_since <= ? AND (profile_id IS NOT NULL OR auto_hidden=0)`).all(now - REMOVE_AFTER_MS);
for (const row of expired) {
  db.exec('BEGIN IMMEDIATE');
  try {
    if (row.profile_id) db.prepare("DELETE FROM records WHERE id=? AND kind='profile'").run(row.profile_id);
    db.prepare('UPDATE photo_pool SET in_use=0,profile_id=NULL WHERE profile_id=?').run(row.escort_id);
    db.prepare('UPDATE source_profiles SET auto_hidden=1,profile_id=NULL,photo_id=NULL WHERE escort_id=?').run(row.escort_id);
    logEvent(row.escort_id, 'hidden', row.name, null);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

const live=db.prepare("SELECT p.*,COALESCE((SELECT SUM(total) FROM clicks WHERE profile_id=p.profile_id),0) clicks FROM source_profiles p WHERE p.auto_hidden=0 AND p.profile_id IS NOT NULL").all();
for(const r of live){
  const b=Math.floor(r.clicks/BAND);
  if(b!==r.last_band){
    db.prepare('UPDATE source_profiles SET last_band=?,band_entered_at=?,clicks_at_entry=?,swap_count=0 WHERE escort_id=?').run(b,now,r.clicks,r.escort_id);
    r.last_band=b;r.band_entered_at=now;r.clicks_at_entry=r.clicks;r.swap_count=0;
  }
}
for(const r of live.filter(r=>!r.locked&&r.swap_count<2&&r.band_entered_at<now-86400000&&r.clicks-r.clicks_at_entry<=0&&getRec(r.profile_id)?.visible!==false).sort((a,b)=>a.clicks-b.clicks).slice(0,MAXSWAP)){
  const file=borrow(r.escort_id);
  if(!file)break;
  giveBack(r.photo_id);
  db.prepare('UPDATE source_profiles SET photo_id=?,swap_count=swap_count+1,band_entered_at=? WHERE escort_id=?')
    .run(db.prepare('SELECT id FROM photo_pool WHERE file=?').get(file).id,now,r.escort_id);
  const p=getRec(r.profile_id);
  if(p){p.photo='/images/pool/t/'+file;saveRec(p)}
  logEvent(r.escort_id,'swap',r.name,null);
}

const all=db.prepare("SELECT id,data FROM records WHERE kind='profile'").all().map(r=>({id:r.id,p:JSON.parse(r.data)})).filter(x=>x.p.visible!==false);
const sumC=db.prepare("SELECT COALESCE(SUM(total),0) n FROM clicks WHERE profile_id=?");
const shQ=db.prepare("SELECT last_shown_at FROM source_profiles WHERE profile_id=?");
all.forEach(x=>{x.c=sumC.get(x.id).n;x.s=shQ.get(x.id)?.last_shown_at||0});
all.sort((a,b)=>Math.floor(a.c/BAND)-Math.floor(b.c/BAND)||a.s-b.s||a.id.localeCompare(b.id));
all.forEach((x,i)=>{x.p.order=i+1;saveRec(x.p)});
const half=Math.ceil(all.length/2);
for(const x of all.slice(0,half))db.prepare('UPDATE source_profiles SET last_shown_at=? WHERE profile_id=?').run(now,x.id);
db.prepare('DELETE FROM source_changes WHERE created_at<?').run(Date.now()-EVENT_KEEP);
const queued = db.prepare('SELECT id,kind,name,detail FROM source_notification_queue ORDER BY id').all();
if (queued.length) {
  const headings = {new:'Eklenenler',hidden:'Silinenler',phone:'Numarası değişenler',name:'İsmi değişenler',back:'Geri gelenler',swap:'Fotoğrafı değişenler'};
  const sections = [];
  for (const [kind, heading] of Object.entries(headings)) {
    const events = queued.filter(event => event.kind === kind);
    if (!events.length) continue;
    const lines = events.map((event, index) => (index + 1) + '. ' + event.name + (event.detail ? ' · ' + event.detail : ''));
    sections.push([heading, ...lines].join('\n'));
  }
  const summary = 'Profil raporu · ' + queued.length + ' değişiklik';
  if (await notify([summary, ...sections].join('\n\n'))) {
    db.prepare('DELETE FROM source_notification_queue WHERE id<=?').run(queued.at(-1).id);
  }
}

const free=db.prepare('SELECT COUNT(*) n FROM photo_pool WHERE in_use=0').get().n;
console.log(`gorunur ${live.length}, bos foto ${free}`);
if(free<10)console.log('UYARI: bos foto azaldı');
await close();
