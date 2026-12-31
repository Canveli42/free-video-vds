import {partitionCards} from '../lib/card-target.mjs';
import {permissionRows,publicationState} from '../lib/publication.mjs';
import {homeDisplayNames} from '../lib/home-display-names.mjs';

export const PERIOD = 12 * 60 * 60 * 1000;
const RETRY = 5 * 60 * 1000;
export const checkpoint = 'last_full_photo_rotation';
const thumb = file => '/images/pool/t/' + file;
const fileFor = photo => /^\/images\/pool\/(?:t\/)?([^/]+)$/.exec(photo || '')?.[1];

// Take this snapshot inside each write transaction, including the midpoint.
// A cleared file may still belong to a hidden or pending manual card, whose
// image is stored only in records and won't be excluded by photo_pool.in_use.
export function approvedRotation(db) {
  const {media} = publicationState(db);
  const rows = permissionRows(db);
  const eligible = rows.filter(row=>row.approved && row.visible && media.has(fileFor(row.photo)));
  const {cards} = partitionCards(eligible.map(row=>({...row,_id:row.id})));
  const active = new Set(cards.map(card=>card.id));
  const reserved = new Set();
  for (const row of rows) {
    if(active.has(row.id))continue;
    const file=fileFor(row.photo?.split(/[?#]/,1)[0]);
    if(!file)continue;
    reserved.add(file);
    try {reserved.add(decodeURIComponent(file));} catch {}
  }
  return {
    allows:id=>active.has(id),
    allowsFile:file=>media.has(file)&&!reserved.has(file)
  };
}

function plan(cards, photos) {
  if (photos.length < cards.length) return null;
  const oldFiles = new Set(cards.map(card => card.oldFile));
  // Prefer photos that were not displayed anywhere in the previous round.
  const free = [...photos.filter(p => !oldFiles.has(p.file)), ...photos.filter(p => oldFiles.has(p.file))];
  const chosen = [];
  for (const card of cards) {
    const i = free.findIndex(p => p.file !== card.oldFile);
    if (i >= 0) {
      chosen.push(free.splice(i, 1)[0]);
      continue;
    }
    // A full pool can still rotate when the final available photo belongs to this card.
    const j = chosen.findIndex((p, index) => p.file !== card.oldFile && cards[index].oldFile !== free[0].file);
    if (j < 0) return null;
    chosen.push(chosen[j]);
    chosen[j] = free.shift();
  }
  return chosen;
}

export function assignPhotos(db, cards, choices, now, logSwap, round = now) {
  const release = db.prepare('UPDATE photo_pool SET in_use=0,profile_id=NULL WHERE profile_id=?');
  const take = db.prepare('UPDATE photo_pool SET in_use=1,profile_id=?,last_used_at=? WHERE id=?');
  const remember = db.prepare('INSERT OR REPLACE INTO photo_history(profile_id,photo_id,used_at) VALUES(?,?,?)');
  const photoId = db.prepare('UPDATE source_profiles SET photo_id=? WHERE escort_id=?');
  const setPhoto = db.prepare("UPDATE records SET data=json_set(data,'$.photo',?) WHERE id=? AND kind='profile'");
  const setManual = db.prepare(`UPDATE records SET data=json_set(data,'$.file',?,'$.round',?,
    '$.balanced',json(?),'$.base',?) WHERE id=? AND kind='manual_profile'`);
  cards.forEach(card => { if (!card.manual) release.run(card.owner); });
  cards.forEach((card, i) => {
    const photo = choices[i];
    if (card.manual) {
      // Released automatic slots stay free for future imports. Manual changes
      // must never generate source events, notification rows or source IDs.
      if (setManual.run(photo.file,round,String(round!==now),card.base ?? 0,card.id).changes !== 1)
        throw Error('Manual photo assignment failed');
      return;
    }
    take.run(card.owner, now, photo.id);
    remember.run(card.owner, photo.id, now);
    if (card.escort_id) photoId.run(photo.id, card.escort_id);
    if(setPhoto.run(thumb(photo.file), card.id).changes!==1)
      throw Error('Automatic photo assignment failed');
    logSwap(card.owner, card.title);
  });
}

export function rotatePhotos(db, now, available, logSwap, eligibility) {
  const lastRun = db.prepare('SELECT value FROM source_config WHERE key=?');
  const due = () => Number(lastRun.get(checkpoint)?.value || 0) + PERIOD;
  const next = due();
  if (next > now) return { next };
  db.exec('BEGIN IMMEDIATE');
  try {
    const currentDue = due();
    if (currentDue > now) {
      db.exec('COMMIT');
      return { next: currentDue };
    }
    const access=eligibility?.(db);
    const rows = db.prepare(`SELECT r.id, json_extract(r.data,'$.photo') AS photo,
      json_extract(r.data,'$.title') AS title, json_extract(r.data,'$.name') AS name, coalesce(json_extract(r.data,'$.visible'),1) AS visible,
      s.escort_id, s.locked, s.auto_hidden
      FROM records r LEFT JOIN source_profiles s ON s.profile_id=r.id WHERE r.kind='profile'`).all();
    const cards = [], reserved = new Set();
    for (const row of rows) {
      const oldFile = fileFor(row.photo);
      if (row.visible && !row.locked && !row.auto_hidden && (!access||access.allows(row.id))) {
        cards.push({...row, oldFile, owner: row.escort_id ?? 'manual:' + row.id});
      } else if (oldFile) {
        reserved.add(oldFile);
      }
    }
    const owners = new Set(cards.map(card => card.owner));
    db.exec(`UPDATE photo_pool SET in_use=0,profile_id=NULL WHERE profile_id GLOB 'manual:*'
      AND NOT EXISTS(SELECT 1 FROM records WHERE id=substr(photo_pool.profile_id,8) AND kind='profile')`);
    const pool = db.prepare('SELECT id,file,in_use,profile_id FROM photo_pool ORDER BY random()').all()
      .filter(p => ((!p.in_use && p.profile_id===null) || owners.has(p.profile_id)) &&
        !reserved.has(p.file) && (!access||access.allowsFile(p.file)) &&
        /^[a-zA-Z0-9_-]+\.(?:jpg|jpeg|webp|png)$/.test(p.file) && available(p.file));
    // Plan the whole grid at once, including each manual card's previous file.
    // Never displace a source-owned slot when the spare pool is exhausted.
    const manual = db.prepare(`SELECT id, json_extract(data,'$.title') AS title,
        json_extract(data,'$.file') AS oldFile FROM records
      WHERE kind='manual_profile' AND coalesce(json_extract(data,'$.visible'),1)=1
        AND nullif(json_extract(data,'$.link'),'') IS NOT NULL
      ORDER BY nullif(json_extract(data,'$.file'),'') IS NULL, rowid`).all()
      .filter(row=>!access||access.allows(row.id));
    for (const row of manual) cards.push({...row,manual:true});
    // The plan consumes previously unused images first. Mix the selection
    // order so the last manual row is not always given a reused image.
    if (manual.length) {
      for (let i=cards.length-1;i>0;i--) {
        const j=Math.floor(Math.random()*(i+1));
        [cards[i],cards[j]]=[cards[j],cards[i]];
      }
    }
    const choices = cards.length ? plan(cards, pool) : null;
    if (!choices) {
      db.exec('COMMIT');
      return {next: now + RETRY, changed: 0};
    }
    assignPhotos(db, cards, choices, now, logSwap);
    homeDisplayNames(db, cards.map(card => ({_id:card.id, title:card.title, name:card.name})), true);
    db.prepare('INSERT OR REPLACE INTO source_config(key,value) VALUES(?,?)').run(checkpoint, String(now));
    db.exec('COMMIT');
    return {next: now + PERIOD, changed: cards.length};
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
