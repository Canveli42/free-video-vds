import {opendir} from 'node:fs/promises';
import {mkdirSync,rmdirSync,lstatSync,unlinkSync} from 'node:fs';
import {join} from 'node:path';

const WEEK=7*86400000;
const generated=/^(?:[a-f0-9]{64}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})\.webp$/;
export function setupUploadMaintenance(db){
 db.exec('CREATE TABLE IF NOT EXISTS unused_uploads(name TEXT PRIMARY KEY,first_unused INTEGER NOT NULL,signature TEXT NOT NULL)');
}
export function protectUpload(db,path){
 db.prepare('DELETE FROM unused_uploads WHERE name=?').run(path.split('/').pop());
}
// Scan values rather than selected fields: hidden profiles, ads, drafts and future record kinds all count.
export function uploadReferences(db,extra){
 const refs=new Set();
 const scan=value=>{
  if(typeof value==='string'){
   let text=value;
   for(let i=0;i<3;i++){
    for(const name of text.match(/[a-f0-9]{64}\.webp|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.webp/g)||[])refs.add(name);
    try{const decoded=decodeURIComponent(text);if(decoded===text)break;text=decoded}catch{break}
   }
  }else if(Array.isArray(value))value.forEach(scan);
  else if(value&&typeof value==='object')Object.values(value).forEach(scan);
 };
 const rows=db.prepare('SELECT id,data FROM records').all();
 if(!rows.some(r=>r.id==='settings'))throw Error('Settings missing; upload cleanup refused');
 for(const row of rows)scan(JSON.parse(row.data)); // Any malformed record aborts, never guesses.
 scan(extra);return refs;
}
export async function cleanUploads({db,dataDir,extra,now=Date.now(),limit=100}){
 const lock=join(dataDir,'.media-maintenance-lock');
 try{mkdirSync(lock,{mode:0o700})}catch(e){if(e.code==='EEXIST')return {skipped:'backup or cleanup lock present'};throw e}
 const result={marked:0,deleted:0,protected:0};
 try{
  const referenced=uploadReferences(db,extra);
  const remove=db.prepare('DELETE FROM unused_uploads WHERE name=?');
  const lookup=db.prepare('SELECT * FROM unused_uploads WHERE name=?');
  const mark=db.prepare('INSERT INTO unused_uploads VALUES(?,?,?) ON CONFLICT(name) DO UPDATE SET first_unused=excluded.first_unused,signature=excluded.signature');
  for(const name of referenced)remove.run(name);
  const directory=await opendir(join(dataDir,'uploads'));
  for await(const entry of directory){
   const name=entry.name;
   if(!generated.test(name)||!entry.isFile())continue;
   if(referenced.has(name)){result.protected++;continue}
   const path=join(dataDir,'uploads',name);
   let stat;try{stat=lstatSync(path)}catch(e){if(e.code==='ENOENT'){remove.run(name);continue}throw e}
   if(!stat.isFile()||stat.isSymbolicLink())continue;
   const signature=`${stat.ino}:${stat.size}:${stat.mtimeMs}`;
   const previous=lookup.get(name);
   if(!previous||previous.signature!==signature||previous.first_unused>now){mark.run(name,now,signature);result.marked++;continue}
   if(now-previous.first_unused<WEEK||now-stat.mtimeMs<WEEK||result.deleted>=limit)continue;
   // No await between fresh DB reference check and unlink: HTTP saves cannot interleave in this process.
   if(uploadReferences(db,extra).has(name)){remove.run(name);result.protected++;continue}
   unlinkSync(path);remove.run(name);result.deleted++;
  }
  // Retain only candidates that still exist; no unbounded stale bookkeeping.
  for(const {name} of db.prepare('SELECT name FROM unused_uploads').all()){
   if(!generated.test(name)){remove.run(name);continue}
   try{lstatSync(join(dataDir,'uploads',name))}catch(e){if(e.code==='ENOENT')remove.run(name);else throw e}
  }
  return result;
 }finally{rmdirSync(lock)}
}
