import { createHash, createHmac } from 'node:crypto';
import { targetKey } from './card-target.mjs';

const hash = parts => createHash('sha256').update(JSON.stringify(parts)).digest('hex');
const poolPath = /^\/images\/pool\/(?:t\/)?([\w.-]+\.(?:jpe?g|png|webp))$/i;
export const cardPhoto = p => p?.manual && p.file ? '/images/pool/t/'+p.file : p?.photo || '';
const poolFile = p => poolPath.exec(cardPhoto(p))?.[1] || '';
// The owner authorizes a contact and the use of separately cleared representative media.
// Never transfer consent to a replacement contact or a new image outside the cleared set.
export const identity = p => hash([p._id,p.link,p.manual===true,p.actionType,p.title,poolFile(p)?'pool':cardPhoto(p)]);
const version = (p,grant) => hash([identity(p),cardPhoto(p),p.visible,grant?.reviewed_at,grant?.approved]);
export function setupPublication(db) {
  db.exec("CREATE TABLE IF NOT EXISTS publication_grants(profile_id TEXT PRIMARY KEY, fingerprint TEXT NOT NULL, approved INTEGER NOT NULL, reviewed_at INTEGER NOT NULL, origin TEXT NOT NULL);"+
    "CREATE TABLE IF NOT EXISTS publication_media(file TEXT PRIMARY KEY, reviewed_at INTEGER NOT NULL);"+
    "CREATE TRIGGER IF NOT EXISTS revoke_deleted AFTER DELETE ON records WHEN OLD.kind IN ('profile','manual_profile') BEGIN DELETE FROM publication_grants WHERE profile_id=OLD.id; END;"+
    "CREATE TRIGGER IF NOT EXISTS revoke_changed AFTER UPDATE OF data,kind ON records WHEN OLD.kind IN ('profile','manual_profile') AND (OLD.kind IS NOT NEW.kind OR json_extract(NEW.data,'$.link') IS NOT json_extract(OLD.data,'$.link') OR json_extract(NEW.data,'$.title') IS NOT json_extract(OLD.data,'$.title') OR json_extract(NEW.data,'$.actionType') IS NOT json_extract(OLD.data,'$.actionType')) BEGIN DELETE FROM publication_grants WHERE profile_id=OLD.id; END;");
}
export function publicationState(db) {
  const grants=new Map(db.prepare('SELECT * FROM publication_grants').all().map(g=>[g.profile_id,g]));
  const media=new Set(db.prepare('SELECT file FROM publication_media').all().map(g=>g.file));
  const allowed = p => {
    const g=grants.get(p?._id);
    return !!(g?.approved && !(Number(p.age)>0 && Number(p.age)<18) && p?.link && cardPhoto(p) && g.fingerprint===identity(p) && (!poolFile(p)||media.has(poolFile(p))));
  };
  return {grants,media,allowed};
}
export function permissionRows(db) {
  const {grants,allowed}=publicationState(db);
  return db.prepare("SELECT data FROM records WHERE kind IN ('profile','manual_profile') ORDER BY rowid").all().map(r=>{
    const p=JSON.parse(r.data),g=grants.get(p._id);
    return {id:p._id,title:p.title,photo:cardPhoto(p),link:p.link,manual:!!p.manual,approved:allowed(p),
      version:version(p,g),visible:p.visible!==false,approvedAt:g?.approved?g.reviewed_at:null};
  });
}
export function reviewPublication(db,body,origin='panel') {
  if(!body?.confirmed || body.confirmed!==true || typeof body.approve!=='boolean'||typeof body.id!=='string'||!body.id) return 400;
  const nested=db.isTransaction;
  if(!nested)db.exec('BEGIN IMMEDIATE');
  try {
    const row=db.prepare("SELECT data FROM records WHERE id=? AND kind IN ('profile','manual_profile')").get(body.id);
    if(!row)return 404;
    const p=JSON.parse(row.data),g=db.prepare('SELECT * FROM publication_grants WHERE profile_id=?').get(body.id);
    if(version(p,g)!==body.version||p._id!==body.id)return 409;
    if(body.approve && (!targetKey(p.link)||!cardPhoto(p)||p.visible===false||(Number(p.age)>0 && Number(p.age)<18)))return 422;
    const now=Math.max(Date.now(),(g?.reviewed_at||0)+1);
    if(body.approve && poolFile(p))db.prepare('INSERT OR IGNORE INTO publication_media(file,reviewed_at) VALUES(?,?)').run(poolFile(p),now);
    db.prepare('INSERT OR REPLACE INTO publication_grants(profile_id,fingerprint,approved,reviewed_at,origin) VALUES (?,?,?,?,?)').run(p._id,identity(p),+body.approve,now,origin);
    if(!nested)db.exec('COMMIT');
    return 200;
  } finally { if(!nested && db.isTransaction)db.exec('ROLLBACK'); }
}
export function publicContact(p,secret){
  const photo=cardPhoto(p);
  const reportToken=createHmac('sha256',secret).update(JSON.stringify([p._id,p.link,photo])).digest('hex');
  const key=targetKey(p.link);
  return {photo,hasContact:!!key,contactKind:key?(key.startsWith('wa:')?'whatsapp':'web'):null,reportToken};
}
