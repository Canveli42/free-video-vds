import {mkdirSync,writeFileSync,unlinkSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {db} from './db.mjs';
import {logEvent,sourceWrite} from './events.mjs';
import {listCity,detail,close,lastFetch} from './escortnews.mjs';
import {notify} from './notify.mjs';

const dataDir=resolve(process.env.DATA_DIR||'data');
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
      unlinkSync(lock);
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
process.once('exit',release);
for(const [signal,code] of [['SIGINT',130],['SIGTERM',143],['SIGHUP',129]])
  process.once(signal,()=>process.exit(code));

const cfg=k=>db.prepare('SELECT value FROM source_config WHERE key=?').get(k)?.value;
const setCfg=(k,v)=>db.prepare('INSERT INTO source_config(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(k,String(v));
const CITY=cfg('city_url')||'https://escortnews.eu/tr/escorts/Cyprus/Kyrenia.html';
const BAND=Number(cfg('band')||20);
const REMOVE_AFTER_MS = 24 * 60 * 60 * 1000;
const REGION=cfg('region')||'karachi';

const putRec=db.prepare("INSERT INTO records(id,kind,data) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data WHERE records.kind='profile'");
const getRec=id=>{const r=db.prepare("SELECT data FROM records WHERE id=? AND kind='profile'").get(id);return r?JSON.parse(r.data):null};
const saveRec=p=>putRec.run(p._id,'profile',JSON.stringify(p));
const EVENT_KEEP=7*86400000;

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
  const row=available.all(pid).find(photo=>!reserved.has(photo.file));
  if(!row)return null;
  db.prepare('UPDATE photo_pool SET in_use=1,profile_id=?,last_used_at=? WHERE id=?').run(pid,Date.now(),row.id);
  db.prepare('INSERT OR IGNORE INTO photo_history(profile_id,photo_id,used_at) VALUES(?,?,?)').run(pid,row.id,Date.now());
  reserved.add(row.file);
  return row.file;
}
const linkFor=phone=>'https://api.whatsapp.com/send?phone='+String(phone).replace(/\D/g,'');

function ensureProfile(row,reserved){
  const id=row.profile_id;
  if(id){const p=getRec(id);if(p){if(p.visible===false&&!row.locked){p.visible=true;saveRec(p)}return id}}
  if(!row.name||!row.phone)return null;
  const file=borrow(row.escort_id,reserved);
  if(!file)return null;
  const rec={_id:'src'+row.escort_id,title:row.name,slug:'e'+row.escort_id,anon:true,label:'Girne',name:row.name,age:row.age||null,
    photo:'/images/pool/t/'+file,link:linkFor(row.phone),order:Date.now(),visible:!row.locked,actionType:'whatsapp',region:REGION};
  saveRec(rec);
  db.prepare('UPDATE source_profiles SET profile_id=?,photo_id=(SELECT id FROM photo_pool WHERE file=?) WHERE escort_id=?').run(rec._id,file,row.escort_id);
  return rec._id;
}

function applyDetail(row,d){
  const phone=String(d.whatsapp||d.phone||'').replace(/\D/g,'')||row.phone||null;
  const name=d.name||row.name;
  if(row.name&&name!==row.name)logEvent(row.escort_id,'name',row.name,row.name+' -> '+name);
  if(row.phone&&row.phone!==phone)logEvent(row.escort_id,'phone',row.name,row.phone+' -> '+phone);
  if(name!==row.name||phone!==row.phone||(d.changed||null)!==row.content_hash)
    db.prepare('UPDATE source_profiles SET name=?,phone=?,content_hash=? WHERE escort_id=?')
      .run(name,phone,d.changed||null,row.escort_id);
  row.name=name;
  row.phone=phone;
  row.age=d.age||null;
  if(row.profile_id){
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

const knownReasons=new Set(['blocked','consent','timeout','http','network','format','upstream','empty']);
const denied=reason=>reason==='blocked'||reason==='consent';
function httpStatus(){
  const code=Number(lastFetch()?.status);
  return Number.isInteger(code)&&code>=100&&code<=599?code:0;
}
function failure(fallback){
  const reason=lastFetch()?.reason;
  return knownReasons.has(reason)?reason:fallback;
}

function normalize(list){
  if(!Array.isArray(list))return null;
  const out=new Map();
  const source=new URL(CITY);
  const host=url=>url.hostname.replace(/^www\./,'');
  for(const item of list){
    if(!item||typeof item!=='object'||typeof item.detailUrl!=='string')return null;
    const id=typeof item.escortId==='string'||Number.isSafeInteger(item.escortId)?String(item.escortId):'';
    if(!/^[0-9]{1,20}$/.test(id)||!item.detailUrl.trim()||item.detailUrl.length>2048)return null;
    if(item.thumbHash!=null&&typeof item.thumbHash!=='string')return null;
    let target;
    try {target=new URL(item.detailUrl)}catch{return null}
    if(target.protocol!=='https:'||target.username||target.password||host(target)!==host(source)||target.port!==source.port)return null;
    const card={escortId:id,detailUrl:target.href,thumbHash:item.thumbHash??null};
    const prev=out.get(id);
    if(prev&&(prev.detailUrl!==card.detailUrl||prev.thumbHash!==card.thumbHash))return null;
    out.set(id,card);
  }
  return [...out.values()];
}

function previousCount(){
  // Older installs may have only last_run, or many consecutive failed runs.
  return Number(cfg('last_success_count'))||Number(cfg('last_run')?.split(':')[1])||
    db.prepare('SELECT COUNT(*) AS n FROM source_profiles WHERE auto_hidden=0 AND missing_since IS NULL').get().n;
}
async function getListing(){
  const previous=previousCount();
  let reason='empty';
  for(let attempt=1;attempt<=3;attempt++){
    try {
      const cards=normalize(await listCity(CITY));
      if(cards===null)return {reason:'format'};
      if(cards.length){
        if(cards.length*10<previous*7)return {reason:'partial',observed:cards.length};
        return {cards};
      }
      reason=failure('empty');
    }catch{reason=failure('exception')}
    console.log('liste alınamadı:',reason,'deneme',attempt);
    if(denied(reason)||reason==='format'||reason==='upstream')break;
    if(attempt<3)await new Promise(r=>setTimeout(r,attempt*30000));
  }
  return {reason};
}

const byId=db.prepare('SELECT * FROM source_profiles WHERE escort_id=?');
async function getDetails(cards){
  const details=new Map();
  let failed=0,stop=false,firstError=0,firstStatus=0;
  for(const card of cards){
    const existing=byId.get(card.escortId);
    if(existing?.locked)continue;
    if(stop){failed++;continue}
    let result;
    try {result=await detail(card.detailUrl)}catch{}
    const phone=result?.whatsapp||result?.phone;
    if(!result||typeof result!=='object'||Array.isArray(result)||
      (result.name!=null&&typeof result.name!=='string')||
      !(result.name?.trim()||existing?.name)||
      typeof phone!=='string'||!/^\d{8,15}$/.test(phone)){
      failed++;
      const code=httpStatus();
      firstStatus||=code;
      if(code>=300)firstError||=code;
      stop=denied(failure('detail'));
      continue;
    }
    details.set(card.escortId,{...result,name:result.name?.trim()||''});
  }
  return {details,failed,detailStatus:firstError||firstStatus};
}

function updateCard(card,now,data,reserved){
  let row=byId.get(card.escortId);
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
    if(data&&!row.locked)applyDetail(row,data);
  }
  if(data||row.profile_id)ensureProfile(row,reserved);
}

function checkMissing(seen,now){
  const mark=db.prepare('UPDATE source_profiles SET missing_since=? WHERE escort_id=?');
  for(const row of db.prepare('SELECT escort_id FROM source_profiles WHERE missing_since IS NULL').all()){
    if(!seen.has(row.escort_id))mark.run(now,row.escort_id);
  }
  // A complete current snapshot must still confirm absence after the grace period.
  const expired=db.prepare('SELECT escort_id,profile_id,name FROM source_profiles WHERE missing_since <= ? AND (profile_id IS NOT NULL OR auto_hidden=0)').all(now-REMOVE_AFTER_MS);
  for(const row of expired){
    if(seen.has(row.escort_id))continue;
    if(row.profile_id)db.prepare("DELETE FROM records WHERE id=? AND kind='profile'").run(row.profile_id);
    db.prepare('UPDATE photo_pool SET in_use=0,profile_id=NULL WHERE profile_id=?').run(row.escort_id);
    db.prepare('UPDATE source_profiles SET auto_hidden=1,profile_id=NULL,photo_id=NULL WHERE escort_id=?').run(row.escort_id);
    logEvent(row.escort_id,'hidden',row.name,null);
  }
}

function orderProfiles(now){
  const profiles=db.prepare("SELECT id,data FROM records WHERE kind='profile'").all()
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

function recordFailure(reason,status=0){
  const fails=sourceWrite(()=>{
    const n=(Number(cfg('listing_fails'))||0)+1;
    setCfg('listing_fails',n);
    setCfg('last_run',Date.now()+':0');
    setCfg('last_status',status);
    setCfg('last_failure_reason',reason);
    setCfg('last_detail_failures',0);
    return n;
  });
  console.error('Senkron başarısız:',reason,'üst üste',fails,'önceki kayıtlar korunuyor');
  return fails===3?'Liste üç turdur doğrulanamadı ('+reason+'). Mevcut kartlar korundu.':'';
}

async function synchronize(){
  const {cards,reason,observed}=await getListing();
  const listStatus=httpStatus();
  if(!cards){
    if(reason==='partial')console.warn('Eksik liste:',observed,'önceki:',previousCount());
    return recordFailure(reason,listStatus);
  }
  const {details,failed,detailStatus}=await getDetails(cards);
  const seen=new Set(cards.map(c=>c.escortId));
  const previous=Number(cfg('listing_fails'))||0;
  const now=Date.now();
  // No awaits in the transaction. Re-read locks and approved records after
  // fetching, and commit the success marker with the changes, never before.
  const visible=sourceWrite(()=>{
    const reserved=reservedFiles();
    for(const card of cards)updateCard(card,now,details.get(card.escortId),reserved);
    if(!failed)checkMissing(seen,now);
    // Keep existing ordering and impression timestamps when the detail pass
    // did not finish. A dropped request must not move approved cards.
    const count=failed?db.prepare("SELECT count(*) AS n FROM records WHERE kind='profile' AND COALESCE(json_extract(data,'$.visible'),1)=1").get().n:orderProfiles(now);
    db.prepare('DELETE FROM source_changes WHERE created_at<?').run(now-EVENT_KEEP);
    setCfg('last_run',now+':'+cards.length);
    setCfg('last_status',failed?detailStatus:listStatus);
    setCfg('last_success',now);
    setCfg('last_success_count',cards.length);
    setCfg('listing_fails',0);
    setCfg('last_detail_failures',failed);
    setCfg('last_failure_reason',failed?'detail':'');
    return count;
  });
  console.log('Liste:',cards.length,'eksik detay:',failed,'görünür:',visible);
  const free=db.prepare('SELECT COUNT(*) n FROM photo_pool WHERE in_use=0').get().n;
  if(free<10)console.warn('UYARI: boş foto azaldı');
  if(previous>=3)return failed?'Liste yeniden alındı. Eksik detay: '+failed+'.':'Liste yeniden alındı.';
  return '';
}

const headings={new:'Eklenenler',hidden:'Silinenler',phone:'Numarası değişenler',name:'İsmi değişenler',back:'Geri gelenler',swap:'Fotoğrafı değişenler'};
async function deliver(status){
  // One bounded automatic report per run, independent of listing availability.
  const candidates=db.prepare("SELECT q.* FROM source_notification_queue q LEFT JOIN source_changes c ON c.id=q.id WHERE COALESCE(c.escort_id,'') NOT GLOB 'manual[-:]*' AND q.kind IN ('new','hidden','phone','name','back','swap') ORDER BY q.id LIMIT 100").all();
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

async function run(){
  if(!acquire()){console.log('senkron zaten çalışıyor');return}
  let status='';
  try{
    try{status=await synchronize()}
    catch(error){
      const reason=[5,6].includes(error.errcode)?'database_busy':'exception';
      console.error('Senkron hatası:',reason);
      process.exitCode=1;
      status=recordFailure(reason);
    }
    try{await deliver(status)}
    catch(error){
      console.error('Bildirim teslimi tamamlanamadı, kuyruk korundu');
      process.exitCode=1;
    }
  }finally{
    try{await close()}finally{release()}
  }
}
await run();
