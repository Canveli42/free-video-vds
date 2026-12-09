import {db} from './db.mjs';
const q=process.argv[2];
if(!q){
  for(const r of db.prepare('SELECT escort_id,name,locked FROM source_profiles ORDER BY name').all())
    console.log(r.locked?'[K]':'[ ]',r.escort_id,r.name||'-');
  process.exit(0);
}
const row=db.prepare('SELECT escort_id,name,locked FROM source_profiles WHERE escort_id=? OR name LIKE ?').get(q,'%'+q+'%');
if(!row){console.log('bulunamadi');process.exit(1)}
const v=row.locked?0:1;
db.prepare('UPDATE source_profiles SET locked=? WHERE escort_id=?').run(v,row.escort_id);
console.log((row.name||row.escort_id),v?'KILITLI':'kilit acik');
