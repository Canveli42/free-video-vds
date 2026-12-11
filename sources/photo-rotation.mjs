import {homeDisplayNames} from '../lib/home-display-names.mjs';

export const PERIOD = 12 * 60 * 60 * 1000;
const RETRY = 5 * 60 * 1000;
export const checkpoint = 'last_full_photo_rotation';
const thumb = file => '/images/pool/t/' + file;
const fileFor = photo => /^\/images\/pool\/(?:t\/)?([^/]+)$/.exec(photo || '')?.[1];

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

export function assignPhotos(db, cards, choices, now, logSwap) {
  const release = db.prepare('UPDATE photo_pool SET in_use=0,profile_id=NULL WHERE profile_id=?');
  const take = db.prepare('UPDATE photo_pool SET in_use=1,profile_id=?,last_used_at=? WHERE id=?');
  const remember = db.prepare('INSERT OR REPLACE INTO photo_history(profile_id,photo_id,used_at) VALUES(?,?,?)');
  const photoId = db.prepare('UPDATE source_profiles SET photo_id=? WHERE escort_id=?');
  const setPhoto = db.prepare("UPDATE records SET data=json_set(data,'$.photo',?) WHERE id=? AND kind='profile'");
  cards.forEach(card => release.run(card.owner));
  cards.forEach((card, i) => {
    const photo = choices[i];
    take.run(card.owner, now, photo.id);
    remember.run(card.owner, photo.id, now);
    if (card.escort_id) photoId.run(photo.id, card.escort_id);
    setPhoto.run(thumb(photo.file), card.id);
    logSwap(card.owner, card.title);
  });
}

export function rotatePhotos(db, now, available, logSwap) {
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
    const rows = db.prepare(`SELECT r.id, json_extract(r.data,'$.photo') AS photo,
      json_extract(r.data,'$.title') AS title, json_extract(r.data,'$.name') AS name, coalesce(json_extract(r.data,'$.visible'),1) AS visible,
      s.escort_id, s.locked, s.auto_hidden
      FROM records r LEFT JOIN source_profiles s ON s.profile_id=r.id WHERE r.kind='profile'`).all();
    const cards = [], reserved = new Set();
    for (const row of rows) {
      const oldFile = fileFor(row.photo);
      if (row.visible && !row.locked && !row.auto_hidden) {
        cards.push({...row, oldFile, owner: row.escort_id ?? 'manual:' + row.id});
      } else if (oldFile) {
        reserved.add(oldFile);
      }
    }
    const owners = new Set(cards.map(card => card.owner));
    db.exec(`UPDATE photo_pool SET in_use=0,profile_id=NULL WHERE profile_id GLOB 'manual:*'
      AND NOT EXISTS(SELECT 1 FROM records WHERE id=substr(photo_pool.profile_id,8) AND kind='profile')`);
    const pool = db.prepare('SELECT id,file,in_use,profile_id FROM photo_pool ORDER BY random()').all()
      .filter(p => (!p.in_use || owners.has(p.profile_id)) && !reserved.has(p.file) && available(p.file));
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
