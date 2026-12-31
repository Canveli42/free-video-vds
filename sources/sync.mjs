import {mkdirSync,writeFileSync,unlinkSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {db} from './db.mjs';
import {logEvent,sourceWrite,purgeSourceEvents} from './events.mjs';
import {listCity,detail,lastFetch} from './escortnews.mjs';
import {adultAge,feedSettings,readJSON} from './feed-json.mjs';
import {notify} from './notify.mjs';

const dataDir=resolve(process.env.DATA_DIR||'data');
db.exec('PRAGMA busy_timeout=5000');
const lock=resolve(dataDir,'.source-sync-lock');
let ownsLock=false;
function acquire() {
  mkdirSync(dataDir,{recursive:true});
  // Serialize stale PID recovery as well as creation. The photo scheduler
  // reads a plain PID, so keep that format.
  return sourceWrite(()=>{
    let previous;
    try { previous=readFileSync(lock,'utf8'); }
    catch(error){if(error.code!=='ENOENT')throw error}
    if(previous!==undefined){
      const pid=Number(previous);
      if(Number.isSafeInteger(pid)&&pid>0){
        try { process.kill(pid,0); return false; }
        catch(error){ if(error.code!=='ESRCH')return false; }
      }
      try{unlinkSync(lock)}catch(error){if(error.code!=='ENOENT')throw error}
    }
    writeFileSync(lock,String(process.pid),{flag:'wx',mode:0o600});
    ownsLock=true;
    return true;
  });
}
function release() {
  if(!ownsLock)return;
  try { if(readFileSync(lock,'utf8')===String(process.pid))unlinkSync(lock); }
  catch(error){if(error.code!=='ENOENT')console.error('sync lock:',error.code)}
  ownsLock=false;
}
const cfg=k=>db.prepare('SELECT value FROM source_config WHERE key=?').get(k)?.value;
const setCfg=(k,v)=>db.prepare('INSERT INTO source_config(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(k,String(v));
const BAND=Math.max(1,Number(cfg('band'))||20);
const REMOVE_AFTER_MS = 24 * 60 * 60 * 1000;
const REGION=cfg('region')||'karachi';

const putRec=db.prepare("INSERT INTO records(id,kind,data) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data WHERE records.kind='profile'");
const getRec=id=>{const r=db.prepare("SELECT data FROM records WHERE id=? AND kind='profile'").get(id);return r?JSON.parse(r.data):null};
const saveRec=p=>putRec.run(p._id,'profile',JSON.stringify(p));

// Manual cards keep their file in the record, not in photo_pool.in_use.
// Snapshot both kinds under the same write lock as the allocations. Existing
// cards win even if a stale pool flag says their photo is free.
function reservedFiles(){
  const reserved=new Set();
  const rows=db.prepare(`SELECT json_extract(data,'$.file') AS file,
    json_extract(data,'$.photo') AS photo FROM records WHERE kind IN ('profile','manual_profile')`);
  for(const row of rows.iterate()){
    for(const value of [row.file,row.photo]){
      if(typeof value!=='string'||!value)continue;
      const file=value.split(/[?#]/,1)[0].split('/').pop();
      reserved.add(file);
      try { reserved.add(decodeURIComponent(file)); } catch {}
    }
  }
  return reserved;
}
function borrow(pid,reserved){
  const available=db.prepare(`SELECT p.id,p.file FROM photo_pool p
    LEFT JOIN photo_history h ON h.photo_id=p.id AND h.profile_id=?
    WHERE p.in_use=0 AND p.profile_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM source_profiles s WHERE s.photo_id=p.id)
    ORDER BY (h.used_at IS NOT NULL), h.used_at, p.last_used_at, random()`);
  const row=available.all(pid).find(photo=>!reserved.has(photo.file)&&/^[a-zA-Z0-9_-]+\.(?:jpg|jpeg|webp|png)$/i.test(photo.file));
  if(!row)return null;
  db.prepare('UPDATE photo_pool SET in_use=1,profile_id=?,last_used_at=? WHERE id=?').run(pid,Date.now(),row.id);
  db.prepare('INSERT OR IGNORE INTO photo_history(profile_id,photo_id,used_at) VALUES(?,?,?)').run(pid,row.id,Date.now());
  reserved.add(row.file);
  return row.file;
}
const linkFor=phone=>'https://api.whatsapp.com/send?phone='+String(phone).replace(/\D/g,'');

function ensureProfile(row,reserved){
  // Drafts still require separate publication approval. A source entry can
  // neither unlock a record nor restore an explicitly hidden profile.
  if(row.profile_id&&getRec(row.profile_id))return row.profile_id;
  if(row.locked||!row.name||!row.phone||!adultAge(row.age))return null;
  const id='src'+row.escort_id;
  if(db.prepare('SELECT 1 FROM records WHERE id=?').get(id))return null;
  const file=borrow(row.escort_id,reserved);
  if(!file)return null;
  const rec={_id:id,title:row.name,slug:'e'+row.escort_id,anon:true,label:'Girne',name:row.name,age:row.age,
    photo:'/images/pool/t/'+file,link:linkFor(row.phone),order:Date.now(),visible:!row.locked,actionType:'whatsapp',region:REGION};
  db.prepare('DELETE FROM publication_grants WHERE profile_id=?').run(id);
  saveRec(rec);
  db.prepare('UPDATE source_profiles SET profile_id=?,photo_id=(SELECT id FROM photo_pool WHERE file=?) WHERE escort_id=?').run(rec._id,file,row.escort_id);
  return rec._id;
}

function applyDetail(row,d){
  const phone=String(d.whatsapp||d.phone||'').replace(/\D/g,'')||row.phone||null;
  const name=d.name||row.name;
  if(row.profile_id&&(row.name!==name||row.phone!==phone)){
    // Revoke even when a missing age prevents writing the new draft.
    db.prepare('DELETE FROM publication_grants WHERE profile_id=?').run(row.profile_id);
  }
  if(row.name&&name!==row.name)logEvent(row.escort_id,'name',row.name,row.name+' -> '+name);
  if(row.phone&&row.phone!==phone)logEvent(row.escort_id,'phone',row.name,null);
  if(name!==row.name||phone!==row.phone||(d.changed||null)!==row.content_hash)
    db.prepare('UPDATE source_profiles SET name=?,phone=?,content_hash=? WHERE escort_id=?')
      .run(name,phone,d.changed||null,row.escort_id);
  row.name=name;
  row.phone=phone;
  row.age=d.age||null;
  if(row.profile_id&&adultAge(row.age)){
    const p=getRec(row.profile_id);
    if(p){
      const before=JSON.stringify(p);
      if(name)p.title=p.name=name;
      if(d.age)p.age=d.age;
      if(phone)p.link=linkFor(phone);
      if(JSON.stringify(p)!==before)saveRec(p);
    }
  }
}

function previousCount(){
  return Number(cfg('last_success_count'))||Number(cfg('last_run')?.split(':')[1])||
    db.prepare("SELECT COUNT(*) AS n FROM source_profiles WHERE source='escortnews' AND auto_hidden=0 AND missing_since IS NULL").get().n;
}

const byId=db.prepare('SELECT * FROM source_profiles WHERE escort_id=?');
const tooSmall=cards=>cards.length*10<previousCount()*7;
// Original city-list cadence: at most three tries, with 30/60 s pauses.
// Stop immediately on access restrictions, Retry-After or malformed data.
async function getListing(city){
  for(let attempt=1;attempt<=3;attempt++){
    const cards=await listCity(city);
    const {reason,retryAt}=lastFetch();
    if(cards.length||attempt===3||retryAt||!['network','timeout','empty','upstream'].includes(reason))return cards;
    await new Promise(r=>setTimeout(r,attempt*30000));
  }
}
async function getSnapshot(settings){
  if(settings.mode==='json'){
    const result=await readJSON(settings);
    if(result.cards&&tooSmall(result.cards))return {reason:'partial',status:result.status};
    return result;
  }
  const city=cfg('city_url')||'https://escortnews.eu/tr/escorts/Cyprus/Kyrenia.html';
  const cards=await getListing(city);
  const {status,reason,retryAt}=lastFetch();
  if(!cards.length)return {status,reason:reason||'empty',retryAt};
  if(tooSmall(cards))return {reason:'partial',status};
  const pending=cards.filter(card=>!byId.get(card.escortId)?.locked);
  const details=new Map();
  for(const card of pending){
    const row=await detail(card.detailUrl);
    if(!row){
      const failure=lastFetch();
      return {cards,failed:pending.length-details.size,status:failure.status,
        reason:failure.reason==='format'?'detail':failure.reason||'detail',retryAt:failure.retryAt};
    }
    details.set(card.escortId,row);
  }
  return {cards,status,details};
}

function updateCard(card,now,data,reserved){
  let row=byId.get(card.escortId);
  if(row?.locked)return;
  if(!row){
    if(!data)return;
    db.prepare('INSERT INTO source_profiles(escort_id,city,detail_url,thumb_hash,first_seen,last_seen,band_entered_at) VALUES(?,?,?,?,?,?,?)')
      .run(card.escortId,'Girne',card.detailUrl,card.thumbHash,now,now,now);
    row=byId.get(card.escortId);
    applyDetail(row,data);
    logEvent(card.escortId,'new',row.name,null);
  } else {
    if(row.missing_since)logEvent(card.escortId,'back',row.name,null);
    db.prepare('UPDATE source_profiles SET last_seen=?,missing_since=NULL,auto_hidden=0,detail_url=?,thumb_hash=COALESCE(?,thumb_hash) WHERE escort_id=?')
      .run(now,card.detailUrl,card.thumbHash,card.escortId);
    if(data)applyDetail(row,data);
  }
  if(data||row.profile_id)ensureProfile(row,reserved);
}

function checkMissing(seen,now){
  const mark=db.prepare('UPDATE source_profiles SET missing_since=? WHERE escort_id=?');
  for(const row of db.prepare("SELECT escort_id FROM source_profiles WHERE source='escortnews' AND locked=0 AND missing_since IS NULL").all()){
    if(!seen.has(row.escort_id))mark.run(now,row.escort_id);
  }
  // A complete current snapshot must still confirm absence after the grace period.
  const expired=db.prepare("SELECT escort_id,profile_id,name FROM source_profiles WHERE source='escortnews' AND locked=0 AND missing_since <= ? AND (profile_id IS NOT NULL OR auto_hidden=0)").all(now-REMOVE_AFTER_MS);
  for(const row of expired){
    if(seen.has(row.escort_id))continue;
    if(row.profile_id)db.prepare("DELETE FROM records WHERE id=? AND kind='profile'").run(row.profile_id);
    db.prepare('UPDATE photo_pool SET in_use=0,profile_id=NULL WHERE profile_id=?').run(row.escort_id);
    db.prepare('UPDATE source_profiles SET auto_hidden=1,profile_id=NULL,photo_id=NULL WHERE escort_id=?').run(row.escort_id);
    logEvent(row.escort_id,'hidden',row.name,null);
  }
}

function orderProfiles(now){
  const profiles=db.prepare("SELECT r.id,r.data FROM records r JOIN source_profiles s ON r.id=s.profile_id WHERE r.kind='profile' AND s.source='escortnews' AND s.locked=0 AND s.auto_hidden=0").all()
    .map(r=>({id:r.id,p:JSON.parse(r.data)})).filter(x=>x.p.visible!==false);
  const sum=db.prepare('SELECT COALESCE(SUM(total),0) n FROM clicks WHERE profile_id=?');
  const shown=db.prepare('SELECT last_shown_at FROM source_profiles WHERE profile_id=?');
  for(const x of profiles){
    x.c=sum.get(x.id).n;
    x.s=shown.get(x.id)?.last_shown_at||0;
  }
  profiles.sort((a,b)=>Math.floor(a.c/BAND)-Math.floor(b.c/BAND)||a.s-b.s||a.id.localeCompare(b.id));
  const stamp=db.prepare('UPDATE source_profiles SET last_shown_at=? WHERE profile_id=?');
  profiles.forEach((x,i)=>{
    if(x.p.order!==i+1){x.p.order=i+1;saveRec(x.p)}
    if(i<Math.ceil(profiles.length/2))stamp.run(now,x.id);
  });
  return profiles.length;
}

const day=86400000;
function recordAttempt(mode,now,status,count,failed=0){
  setCfg('feed_mode',mode);
  setCfg('last_run',now+':'+count);
  setCfg('last_status',status);
  setCfg('last_detail_failures',failed);
  if(count){
    setCfg('last_listing',now);
    setCfg('last_listing_count',count);
  }
}

function recordFailure(mode,{reason='detail',status=0,cards,failed=0,retryAt=0}){
  const fails=sourceWrite(()=>{
    const now=Date.now();
    const n=(Number(cfg('listing_fails'))||0)+1;
    const blocked=reason==='blocked'||reason==='consent';
    const delay=blocked?day:Math.min(day,900000*2**Math.min(n-1,7));
    recordAttempt(mode,now,status,cards?.length||0,failed);
    setCfg('listing_fails',n);
    setCfg('last_failure_reason',reason);
    setCfg('retry_mode',mode);
    setCfg('retry_reason',reason);
    setCfg('next_retry_at',Math.max(now+delay,retryAt));
    return n;
  });
  console.error('Senkron başarısız:',reason,'HTTP',status,'üst üste',fails,'önceki kayıtlar korunuyor');
  if(fails===1&&reason==='blocked')return 'Kaynak erişimi reddetti. Mevcut kartlar korundu.';
  return fails===3?'Üç turdur tam eşitleme yapılamadı. Mevcut kartlar korundu.':'';
}

function prepareFeed(settings){
  const mode=cfg('feed_mode');
  // Honour a block recorded by the previous version, before backoff existed.
  const prior=Number(cfg('last_run')?.split(':')[0])||0;
  const legacyBlock=!mode&&[401,403,407,429].includes(Number(cfg('last_status')));
  let next=Number(cfg('next_retry_at'))||0;
  if(legacyBlock&&settings.mode!=='json'){
    next=Math.max(next,prior+day);
    setCfg('next_retry_at',next);
    setCfg('retry_mode','html');
    setCfg('retry_reason','blocked');
  }
  if(settings.reason){
    setCfg('feed_mode',settings.mode);
    setCfg('last_failure_reason',settings.reason);
    console.warn('Eşitleme bekliyor:',settings.reason);
    return false;
  }
  if(next>Date.now()&&!(cfg('retry_mode')==='html'&&settings.mode==='json')){
    setCfg('feed_mode',settings.mode);
    setCfg('last_failure_reason',cfg('retry_reason')||'blocked');
    console.log('Kaynak için yeniden deneme zamanı bekleniyor');
    return 'waiting';
  }
  return true;
}

async function synchronize(settings){
  const {mode}=settings;
  const ready=sourceWrite(()=>prepareFeed(settings));
  if(ready==='waiting')return null;
  if(!ready)return '';
  if(!hasPublicationGate())return recordFailure(mode,{reason:'config'});
  const snapshot=await getSnapshot(settings);
  const {cards,reason,failed,details,status}=snapshot;
  if(reason||failed)return recordFailure(mode,{...snapshot,reason:reason||'detail'});
  // Validate again inside the transaction in case an operator unlocked a
  // skipped profile or changed ownership while the network work was pending.
  const now=Date.now();
  const previous=Number(cfg('listing_fails'))||0;
  return sourceWrite(()=>{
    if(!hasPublicationGate())return recordFailure(mode,{reason:'config'});
    let missing=0;
    for(const card of cards){
      const row=byId.get(card.escortId);
      if(row&&row.source!=='escortnews')return recordFailure(mode,{reason:'format',status});
      if(!row?.locked&&!details.has(card.escortId))missing++;
    }
    if(missing)return recordFailure(mode,{cards,status,failed:missing});
    const reserved=reservedFiles();
    for(const card of cards)updateCard(card,now,details.get(card.escortId),reserved);
    checkMissing(new Set(cards.map(c=>c.escortId)),now);
    orderProfiles(now);
    recordAttempt(mode,now,status,cards.length);
    setCfg('last_success',now);
    setCfg('last_success_count',cards.length);
    setCfg('listing_fails',0);
    setCfg('next_retry_at',0);
    setCfg('retry_mode','');
    setCfg('retry_reason','');
    setCfg('last_failure_reason','');
    return previous>=3?'Tam eşitleme yeniden tamamlandı.':'';
  });
}

function hasPublicationGate(){
  return db.prepare("SELECT COUNT(*) AS n FROM sqlite_schema WHERE (type='table' AND name='publication_grants') OR (type='trigger' AND tbl_name='records' AND name IN ('revoke_deleted','revoke_changed'))").get().n===3;
}

const headings={new:'Eklenenler',hidden:'Silinenler',phone:'Numarası değişenler',name:'İsmi değişenler',back:'Geri gelenler',swap:'Fotoğrafı değişenler'};
async function deliver(status){
  // One bounded automatic report per run, independent of listing availability.
  purgeSourceEvents();
  if(!process.env.TELEGRAM_TOKEN||!process.env.TELEGRAM_CHAT)return;
  const candidates=db.prepare("SELECT q.* FROM source_notification_queue q JOIN source_changes c ON c.id=q.id AND c.kind=q.kind WHERE c.escort_id NOT GLOB 'manual[-:]*' AND q.kind IN ('new','hidden','phone','name','back','swap') ORDER BY q.id LIMIT 100").all();
  const batch=[];
  let budget=3400;
  for(const event of candidates){
    const line=(event.name+(event.detail?' · '+event.detail:'')).slice(0,500);
    if(line.length+8>budget)break;
    batch.push({...event,line});
    budget-=line.length+8;
  }
  if(!status&&!batch.length)return;
  const parts=[];
  if(status)parts.push(status);
  if(batch.length)parts.push('Profil raporu · '+batch.length+' değişiklik');
  for(const [kind,heading] of Object.entries(headings)){
    const lines=batch.filter(e=>e.kind===kind).map((e,i)=>(i+1)+'. '+e.line);
    if(lines.length)parts.push([heading,...lines].join('\n'));
  }
  if(await notify(parts.join('\n\n'))!==true){
    console.warn('Bildirim onaylanmadı, kuyruk korundu');
    return;
  }
  if(batch.length)sourceWrite(()=>{
    const ack=db.prepare('DELETE FROM source_notification_queue WHERE id=? AND kind=? AND name=? AND detail IS ?');
    for(const event of batch)ack.run(event.id,event.kind,event.name,event.detail);
  });
}

export async function run(){
  if(!acquire()){console.log('senkron zaten çalışıyor');return}
  let status='';
  try{
    const settings=feedSettings();
    try{status=await synchronize(settings)}
    catch(error){
      const reason=[5,6].includes(error.errcode)?'database_busy':'exception';
      console.error('Senkron hatası:',reason);
      process.exitCode=1;
      status=recordFailure(settings.mode,{reason});
    }
    if(settings.mode==='disabled')return;
    try{await deliver(status)}
    catch(error){
      console.error('Bildirim teslimi tamamlanamadı, kuyruk korundu');
      process.exitCode=1;
    }
    if(status===null)return 'waiting';
  }finally{
    release();
  }
}
if(import.meta.main??(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)){
  process.once('exit',release);
  for(const [signal,code] of [['SIGINT',130],['SIGTERM',143],['SIGHUP',129]])
    process.once(signal,()=>process.exit(code));
  const result=await run();
  if(result!=='waiting' && !process.exitCode && cfg('feed_mode')!=='disabled' && cfg('last_failure_reason'))process.exitCode=2;
}
