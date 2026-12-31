import {dayKey} from '../storage.mjs';
import {partitionCards,rankCards} from '../lib/card-target.mjs';
import {assignPhotos, checkpoint, PERIOD} from './photo-rotation.mjs';

const stateKey = 'photo_balance_round';

function eligibleCards(db, firstDay, lastDay, access) {
  const automatic = db.prepare(`SELECT r.id, json_extract(r.data,'$.title') AS title, json_extract(r.data,'$.link') AS link,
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
  const manual = db.prepare(`SELECT r.id, 1 AS manual, p.id AS photoId, p.file,
      json_extract(r.data,'$.link') AS link, json_extract(r.data,'$.order') AS 'order',
      json_extract(r.data,'$.round') AS round, json_extract(r.data,'$.base') AS base,
      json_extract(r.data,'$.balanced') AS balanced,
      coalesce((SELECT sum(c.total) FROM clicks c WHERE c.profile_id=r.id AND c.day BETWEEN ? AND ?),0) AS total
    FROM records r JOIN photo_pool p ON p.file=json_extract(r.data,'$.file')
    WHERE r.kind='manual_profile' AND p.in_use=0 AND p.profile_id IS NULL
      AND coalesce(json_extract(r.data,'$.visible'),1)=1
      AND nullif(json_extract(r.data,'$.link'),'') IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM records a WHERE a.kind='profile'
        AND json_extract(a.data,'$.photo') IN ('/images/pool/t/' || p.file, '/images/pool/' || p.file))
    ORDER BY r.id`).all(firstDay, lastDay);
  const rows = automatic.concat(manual)
    .filter(c=>!access||(access.allows(c.id)&&access.allowsFile(c.file)))
    .map(c=>({...c,_id:c.id,photo:'/images/pool/t/'+c.file}));
  return partitionCards(rows).cards;
}

export function balancePhotos(db, now, available, logSwap, eligibility) {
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
    const access=eligibility?.(db);
    if (state?.round !== round) {
      const day = dayKey(now);
      const baseline = now < midpoint ? eligibleCards(db,day,day,access).map(c => [c.id,c.photoId,c.total]) : [];
      save.run(stateKey, JSON.stringify({round, day, baseline, shared:true, done:now >= midpoint}));
    } else if (!state.done) {
      // A deployment partway through an old round has source baselines in
      // source_config and manual baselines in the records. Migrate once only.
      if (!state.shared) {
        for (const card of eligibleCards(db,state.day,dayKey(now),access)) {
          if (card.manual && card.round===round && !card.balanced &&
              state.day===dayKey(round) && Number.isFinite(card.base)) {
            state.baseline.push([card.id,card.photoId,card.base]);
          }
        }
        state.shared=true;
        save.run(stateKey,JSON.stringify(state));
      }
      if (now < midpoint) {
        db.exec('COMMIT');
        return midpoint;
      }
      const bases = new Map(state.baseline.map(([id,photoId,total]) => [id,{photoId,total}]));
      const ranked = [];
      for (const card of eligibleCards(db,state.day,dayKey(now),access)) {
        const base = bases.get(card.id);
        if (base?.photoId === card.photoId && available(card.file)) {
          ranked.push({...card, clicks:card.total-base.total});
        }
      }
      const ordered = rankCards(ranked,new Map(ranked.map(c=>[c.id,c.clicks])),now);
      const low = ordered[0], high = ordered.at(-1);
      if (low && high.clicks > low.clicks) {
        const choices = [high,low].map(card => ({id:card.photoId,file:card.file}));
        assignPhotos(db,[low,high],choices,now,logSwap,round);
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
