import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,mkdirSync,writeFileSync,utimesSync,existsSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {setupUploadMaintenance,cleanUploads,protectUpload} from './upload-maintenance.mjs';
const WEEK=7*86400000,now=Date.now(),name=n=>n.toString(16).padStart(64,'0')+'.webp';
function fixture(){
 const dataDir=mkdtempSync(tmpdir()+'/upload-clean-');mkdirSync(dataDir+'/uploads');
 const db=new DatabaseSync(dataDir+'/site.sqlite');db.exec('CREATE TABLE records(id TEXT PRIMARY KEY,kind TEXT,data TEXT)');
 db.prepare('INSERT INTO records VALUES(?,?,?)').run('settings','settings','{}');setupUploadMaintenance(db);
 const file=(n,mtime=now-30*86400000)=>{const path=dataDir+'/uploads/'+name(n);writeFileSync(path,'photo');utimesSync(path,new Date(mtime),new Date(mtime));return path};
 const record=(id,data)=>db.prepare('INSERT OR REPLACE INTO records VALUES(?,?,?)').run(id,'profile',JSON.stringify(data));
 return {db,dataDir,file,record,run:(time=now,extra=[],limit=100)=>cleanUploads({db,dataDir,now:time,extra,limit}),close:()=>{db.close();rmSync(dataDir,{recursive:true,force:true})}};
}
test('shared, hidden, ad, encoded and static references survive; only seven-day orphans expire',async()=>{
 const f=fixture();try{
  for(let n=1;n<=7;n++)f.file(n);
  f.record('hidden',{visible:false,photo:'/uploads/'+name(1)});f.record('second',{photo:'/uploads/'+name(1)});
  f.record('settings',{adImage:'/uploads/'+name(2)});
  f.record('future-blog',{html:'<img src="https://freevideochatlive.com/uploads/'+encodeURIComponent(name(3)).replace('0','%30')+'">'});
  const extra=[{image:'/uploads/'+name(4)},'url(/uploads/'+name(5)+')'];
  await f.run(now,extra);await f.run(now+WEEK-1,extra);assert(existsSync(f.dataDir+'/uploads/'+name(6)));
  assert.equal((await f.run(now+WEEK,extra,1)).deleted,1);assert.equal([6,7].filter(n=>existsSync(f.dataDir+'/uploads/'+name(n))).length,1);
  for(let n=1;n<=5;n++)assert(existsSync(f.dataDir+'/uploads/'+name(n)));
  await f.run(now+WEEK+1,extra);for(const n of [6,7])assert(!existsSync(f.dataDir+'/uploads/'+name(n)));
 }finally{f.close()}
});
test('reuse resets grace; newly uploaded files and restored references are protected',async()=>{
 const f=fixture();try{
  const p=f.file(1);await f.run();protectUpload(f.db,'/uploads/'+name(1));await f.run(now+WEEK);assert(existsSync(p));
  f.record('restored',{photo:'/uploads/'+name(1)});await f.run(now+2*WEEK);assert(existsSync(p));
  f.db.prepare('DELETE FROM records WHERE id=?').run('restored');await f.run(now+3*WEEK);assert(existsSync(p));
  await f.run(now+4*WEEK);assert(!existsSync(p));
  const recent=f.file(2,now+4*WEEK);await f.run(now+4*WEEK);await f.run(now+5*WEEK-1);assert(existsSync(recent));
 }finally{f.close()}
});
test('malformed records, backup lock and unknown files fail closed; candidates survive restart',async()=>{
 const f=fixture();try{
  const p=f.file(1);await f.run();
  mkdirSync(f.dataDir+'/.media-maintenance-lock');assert.match((await f.run(now+WEEK)).skipped,/lock/);rmSync(f.dataDir+'/.media-maintenance-lock',{recursive:true});assert(existsSync(p));
  f.db.prepare('INSERT INTO records VALUES(?,?,?)').run('broken','profile','{');await assert.rejects(f.run(now+WEEK));assert(existsSync(p));assert(!existsSync(f.dataDir+'/.media-maintenance-lock'));
  f.db.prepare('DELETE FROM records WHERE id=?').run('broken');
  writeFileSync(f.dataDir+'/uploads/manual.webp','keep');symlinkSync(p,f.dataDir+'/uploads/'+name(2));
  // A new module invocation uses the persisted SQLite first-unused date.
  await cleanUploads({db:f.db,dataDir:f.dataDir,extra:[],now:now+WEEK});assert(!existsSync(p));assert(existsSync(f.dataDir+'/uploads/manual.webp'));
 }finally{f.close()}
});
