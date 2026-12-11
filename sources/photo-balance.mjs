import {dayKey} from '../storage.mjs';
import {assignPhotos, checkpoint, PERIOD} from './photo-rotation.mjs';

const stateKey = 'photo_balance_round';

function eligibleCards(db, firstDay, lastDay) {
  return db.prepare(`SELECT r.id, json_extract(r.data,'$.title') AS title,
    s.escort_id, p.profile_id AS owner, p.id AS photoId, p.file,
    coalesce((SELECT sum(c.total) FROM clicks c WHERE c.profile_id=r.id AND c.day BETWEEN ? AND ?),0) AS total
    FROM records r
    LEFT JOIN source_profiles s ON s.profile_id=r.id
    JOIN photo_pool p ON p.profile_id=coalesce(s.escort_id,'manual:' || r.id) AND p.in_use=1
    WHERE r.kind='profile' AND coalesce(json_extract(r.data,'$.visible'),1)=1
      AND coalesce(s.locked,0)=0 AND coalesce(s.auto_hidden,0)=0
      AND nullif(json_extract(r.data,'$.link'),'') IS NOT NULL
      AND json_extract(r.data,'$.photo')='/images/pool/t/' || p.file
    ORDER BY r.id`).all(firstDay, lastDay);
}

export function balancePhotos(db, now, available, logSwap) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const get = db.prepare('SELECT value FROM source_config WHERE key=?');
    const round = Number(get.get(checkpoint)?.value || 0);
    const midpoint = round + PERIOD / 2, end = round + PERIOD;
    if (!round || now >= end) {
      db.exec('COMMIT');
      return Infinity;
    }
    const save = db.prepare('INSERT OR REPLACE INTO source_config(key,value) VALUES(?,?)');
    const state = JSON.parse(get.get(stateKey)?.value || 'null');
    if (state?.round !== round) {
      const day = dayKey(now);
      const baseline = now < midpoint ? eligibleCards(db,day,day).map(c => [c.id,c.photoId,c.total]) : [];
      save.run(stateKey, JSON.stringify({round, day, baseline, done:now >= midpoint}));
    } else if (!state.done && now >= midpoint) {
      const bases = new Map(state.baseline.map(([id,photoId,total]) => [id,{photoId,total}]));
      const ranked = [];
      for (const card of eligibleCards(db,state.day,dayKey(now))) {
        const base = bases.get(card.id);
        if (base?.photoId === card.photoId && available(card.file)) {
          ranked.push({...card, clicks:card.total-base.total});
        }
      }
      ranked.sort((a,b) => a.clicks-b.clicks);
      const low = ranked[0], high = ranked.at(-1);
      if (low && high.clicks > low.clicks) {
        const choices = [high,low].map(card => ({id:card.photoId,file:card.file}));
        assignPhotos(db,[low,high],choices,now,logSwap);
      }
      save.run(stateKey, JSON.stringify({round,done:true}));
    }
    db.exec('COMMIT');
    return now < midpoint ? midpoint : end;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
