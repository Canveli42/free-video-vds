import {publicationState} from './lib/publication.mjs';
import {randomInt, randomUUID} from 'node:crypto';
import {targetKey} from './lib/card-target.mjs';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';

import {checkpoint, PERIOD} from './sources/photo-rotation.mjs';

// The common rotation stores a manual selection in the record itself. A new
// import can reclaim it, in which case the next read selects an unused image.
const thumb = file => '/images/pool/t/' + file;
const available = file => existsSync(resolve('public/images/pool/t',file)) || existsSync(resolve('dist/pool/t',file));
const trDate = new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'});

function assignSparePhotos(models, free, exists) {
  if (!models.length) return;
  const choices = [...free];
  for (let i=choices.length-1; i>0; i--) {
    const j=randomInt(i+1);
    [choices[i],choices[j]]=[choices[j],choices[i]];
  }
  const previous = new Set(models.map(m=>m.file));
  choices.sort((a,b)=>Number(previous.has(b))-Number(previous.has(a)));
  const assigned = [];
  for (const m of models) {
    const old = m.file;
    m.file = '';
    while (choices.length && !m.file) {
      let file = choices.pop();
      if (!exists(file)) continue;
      if (file === old) {
        while (choices.length && !exists(choices.at(-1))) choices.pop();
        if (choices.length) {
          choices.unshift(file);
          file = choices.pop();
        } else if (assigned.length) {
          const other = assigned[0];
          [file,other.file] = [other.file,file];
        }
      }
      m.file = file;
      assigned.push(m);
    }
  }
}

export function manualProfiles(db, displayed = [], exists = available, now = Date.now()) {
  if(db.isTransaction)return selectManual(db,displayed,exists,now);
  // Use a read transaction for the normal case. Retry selection from the latest
  // snapshot under a write lock only when a read snapshot could not be upgraded.
  for(let pass=0;pass<2;pass++){
    db.exec(pass?'BEGIN IMMEDIATE':'BEGIN');
    try{
      const result=selectManual(db,displayed,exists,now);
      db.exec('COMMIT');
      return result;
    }catch(error){
      if(db.isTransaction)db.exec('ROLLBACK');
      if(pass || (error.errcode & 255)!==5)throw error;
    }
  }
}
function selectManual(db, displayed, exists, now) {
  const rows = db.prepare("SELECT data FROM records WHERE kind='manual_profile' AND COALESCE(json_extract(data,'$.visible'),1)<>0 ORDER BY rowid").all();
  if (!rows.length) return [];
  const models = rows.map(row => JSON.parse(row.data));
  const taken = new Set(displayed.map(p => p.photo));
  const pool = db.prepare('SELECT file FROM photo_pool WHERE in_use=0 AND profile_id IS NULL').all();
  // Include hidden cards and stale pool bookkeeping as well as the rendered snapshot.
  for (const {photo} of db.prepare("SELECT json_extract(data,'$.photo') AS photo FROM records WHERE kind='profile'").all()) taken.add(photo);
  for(const {file} of db.prepare("SELECT json_extract(data,'$.file') AS file FROM records WHERE kind='manual_profile' AND json_extract(data,'$.visible')=0").all())if(file)taken.add(thumb(file));
  const free = new Set(pool.map(p => p.file).filter(file =>
    /^[a-zA-Z0-9_-]+\.(?:jpg|jpeg|webp|png)$/.test(file) &&
    !taken.has(thumb(file)) && !taken.has('/images/pool/'+file)));
  const policy=db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='publication_grants'").get()?publicationState(db):null;
  const anchor = Number(db.prepare('SELECT value FROM source_config WHERE key=?').get(checkpoint)?.value) || 0;
  // If the automatic pool has no active cards, its checkpoint may stop
  // advancing. Allow a normal five-minute retry before following its cadence.
  const elapsed = now - anchor;
  const round = anchor && elapsed < PERIOD+300000 ? anchor :
    anchor + Math.floor(elapsed/PERIOD)*PERIOD;
  const midpoint = now >= round + PERIOD / 2;
  const refresh = [];
  let count;
  const clicks = m => {
    count ??= db.prepare('SELECT coalesce(sum(total),0) AS n FROM clicks WHERE profile_id=? AND day BETWEEN ? AND ?');
    return count.get(m._id,trDate.format(round),trDate.format(now)).n;
  };
  for (const m of models) {
    const usable=!!(m.file&&free.delete(m.file)&&exists(m.file));
    if (usable && policy) {
      // Only the common scheduler rotates an approved card. An unreviewed
      // draft must keep the exact image that the moderator is reviewing.
      continue;
    }
    if (m.round !== round || !usable) {
      // New cards, missing files or images reclaimed by an automatic card.
      m.round = round;
      m.base = midpoint ? 0 : clicks(m);
      m.balanced = midpoint;
      refresh.push(m);
    }
  }
  // The six-hour swap belongs exclusively to the shared scheduler. A request
  // arriving at the boundary must never trigger a second, manual-only swap.
  if(policy){
    const active=refresh.filter(p=>policy.grants.get(p._id)?.approved);
    assignSparePhotos(active,free,f=>policy.media.has(f)&&exists(f));
    for(const p of active)free.delete(p.file);
    assignSparePhotos(refresh.filter(p=>!policy.grants.get(p._id)?.approved),free,exists);
  }else assignSparePhotos(refresh, free, exists);
  const changed = models.map((m,i)=>({id:m._id,data:JSON.stringify(m),old:rows[i].data})).filter(r=>r.data!==r.old);
  if (changed.length) {
    // Bound writes to the manual records and commit both sides of a swap together.
    const update=db.prepare("UPDATE records SET data=? WHERE kind='manual_profile' AND id=? AND data=?");
    db.exec('SAVEPOINT manual_photos');
    try {
      for (const r of changed) {
        if (!update.run(r.data,r.id,r.old).changes) throw Error('Manuel liste değişti. Listeyi yenile.');
      }
      db.exec('RELEASE manual_photos');
    } catch (err) {
      db.exec('ROLLBACK TO manual_photos; RELEASE manual_photos');
      throw err;
    }
  }
  return models.map(({_id,title,link,actionType,order,file,visible}) => ({
    _id, title, link, actionType, order, visible:visible!==false, manual:true, photo:file ? thumb(file) : ''
  }));
}

const whatsapp = new Set(['wa.me','www.wa.me','whatsapp.com','www.whatsapp.com','api.whatsapp.com','web.whatsapp.com']);
function invalid(error, status=400) { return {status, body:{error}}; }

export function manageManual(db, body, profileDestination) {
  if (body.action === 'manualList') return {status:200,body:{profiles:manualProfiles(db)}};
  db.exec('BEGIN IMMEDIATE');
  try {
    const result=changeManual(db,body,profileDestination);
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function changeManual(db, body, profileDestination) {
  if (body.action === 'manualCreate') {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title || title.length > 60 || /[\u0000-\u001f\u007f]/.test(title)) return invalid('Model adı 1–60 karakter olmalı.');
    if (body.consent !== true) return invalid('Yayın iznini doğrula.');
    if (typeof body.link !== 'string' || body.link.length > 2048) return invalid('Telefonu veya bağlantıyı kontrol et.');
    let dest;
    try { dest = new URL(profileDestination(body.link)); }
    catch { return invalid('Geçerli bir telefon veya HTTPS adresi gir.'); }
    if (dest.protocol !== 'https:' || dest.href.length > 2048) return invalid('Bağlantı HTTPS olmalı.');
    const key=targetKey(dest.href);
    if (!key) return invalid('Geçerli bir telefon veya HTTPS adresi gir.');
    const existing=db.prepare("SELECT json_extract(data,'$.link') AS link FROM records WHERE kind='manual_profile' OR (kind='profile' AND COALESCE(json_extract(data,'$.visible'),1)=1)").all();
    if (existing.some(p=>targetKey(p.link)===key)) return invalid('Bu bağlantı başka bir kartta kayıtlı. Mevcut kartı kontrol et.',409);
    const actionType = whatsapp.has(dest.hostname) ? 'whatsapp' : 'click';
    const id = 'manual-' + randomUUID();
    const record = {_id:id, title, link:dest.href, actionType, manual:true, visible:true, order:Date.now(), consentAt:Date.now()};
    // Only the server can set the ID and kind. One atomic write also handles retries.
    const inserted = db.prepare(
      "INSERT INTO records(id,kind,data) SELECT ?,'manual_profile',? WHERE NOT EXISTS ("+
      "SELECT 1 FROM records WHERE kind='manual_profile' AND json_extract(data,'$.title')=? AND json_extract(data,'$.link')=?)"
    ).run(id, JSON.stringify(record), title, dest.href);
    if (!inserted.changes) return invalid('Bu ad ve bağlantı zaten kayıtlı. Listeyi yenileyebilirsin.',409);
  } else if (body.action === 'manualDelete') {
    if (typeof body.id !== 'string' || !/^manual-[a-f0-9-]{36}$/.test(body.id) ||
        !db.prepare("DELETE FROM records WHERE kind='manual_profile' AND id=?").run(body.id).changes) {
      return invalid('Manuel model bulunamadı. Listeyi yenileyebilirsin.',404);
    }
  } else {
    return invalid('Geçersiz işlem.');
  }
  return {status:200,body:{profiles:manualProfiles(db)}};
}
