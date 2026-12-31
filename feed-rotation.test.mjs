import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {approvedRotation,rotatePhotos,PERIOD} from './sources/photo-rotation.mjs';
import {permissionRows,reviewPublication} from './lib/publication.mjs';

test('approved manual and source cards share the pool without moving pending images or losing grants',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'feed-rotation-'));
  process.env.DATA_DIR=dir;
  const seed=new DatabaseSync(join(dir,'site.sqlite'));
  seed.exec("CREATE TABLE records(id TEXT PRIMARY KEY,kind TEXT NOT NULL,data TEXT NOT NULL);INSERT INTO records VALUES('settings','settings','{}')");
  seed.close();
  const {db}=await import('./sources/db.mjs');
  t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true})});
  const {balancePhotos}=await import('./sources/photo-balance.mjs');
  const {logEvent}=await import('./sources/events.mjs');
  const {dayKey}=await import('./storage.mjs');
  const start=Date.UTC(2026,0,2,18);
  const photos=()=>Object.fromEntries(permissionRows(db).map(row=>[row.id,row.photo.split('/').pop()]));
  const grants=()=>db.prepare('SELECT * FROM publication_grants ORDER BY profile_id').all();
  const log=(owner,name)=>logEvent(owner,'swap',name,null);
  const verify=db=>{assert.ok(db.isTransaction);return approvedRotation(db)};
  const available=file=>{assert.ok(['1.jpg','2.jpg'].includes(file));return true};
  const tick=(now=start)=>rotatePhotos(db,now,available,log,verify);
  const balance=now=>balancePhotos(db,now,available,log,verify);
  for(let n=1;n<=5;n++){
    const manual=n%2===0,id=(manual?'manual-':'src')+n,file=n+'.jpg';
    db.prepare('INSERT INTO photo_pool(id,file,width,height,in_use,profile_id,added_at) VALUES(?,?,10,10,?,?,0)')
      .run(n,file,manual||n===5?0:1,manual||n===5?null:String(n));
    if(n===5)continue; // unapproved spare
    const profile={_id:id,title:id,link:'https://example.test/'+n,visible:true,age:25,actionType:'click',
      ...(manual?{manual:true,file}:{photo:'/images/pool/t/'+file})};
    db.prepare('INSERT INTO records VALUES(?,?,?)').run(id,manual?'manual_profile':'profile',JSON.stringify(profile));
    if(!manual)db.prepare("INSERT INTO source_profiles(escort_id,profile_id,photo_id,first_seen,last_seen,detail_url) VALUES(?,?,?,0,0,'https://example.test')")
      .run(String(n),id,n);
  }
  for(const {id,version} of permissionRows(db)){
    if(['src1','manual-2'].includes(id))assert.equal(reviewPublication(db,{id,version,approve:true,confirmed:true},'fixture'),200);
  }
  // Even media cleared previously remains reserved by its pending owner.
  db.exec("INSERT INTO publication_media VALUES('3.jpg',0),('4.jpg',0)");
  const approved=grants(),original=photos();
  assert.deepEqual(tick(),{next:start+PERIOD,changed:2});
  const swapped={...original,src1:'2.jpg','manual-2':'1.jpg'};
  assert.deepEqual(photos(),swapped);
  assert.deepEqual(grants(),approved);
  assert.equal(balance(start),start+PERIOD/2);
  const click=db.prepare('INSERT INTO clicks VALUES(?,?,?)');
  click.run('manual-2',dayKey(start),10);
  click.run('src3',dayKey(start),100);
  click.run('manual-4',dayKey(start),200);
  const middle=start+PERIOD/2;
  assert.equal(balance(middle),start+PERIOD);
  assert.deepEqual(photos(),original);
  assert.deepEqual(grants(),approved);
  assert.equal(db.prepare("SELECT sum(total) AS n FROM clicks").get().n,310);
  assert.deepEqual(db.prepare('SELECT escort_id FROM source_changes').all().map(r=>r.escort_id),['1','1']);
  assert.equal(db.prepare('SELECT count(*) AS n FROM source_notification_queue').get().n,2);
  const next=start+PERIOD;
  assert.equal(tick(next).changed,2);
  assert.equal(balance(next),next+PERIOD/2);
  db.exec("DELETE FROM publication_grants WHERE profile_id='manual-2'");
  click.run('manual-2',dayKey(next),500);
  assert.equal(balance(next+PERIOD/2),next+PERIOD);
  assert.deepEqual(photos(),swapped);
  assert.equal(tick(next+PERIOD).changed,0);
  assert.deepEqual(photos(),swapped);
});
