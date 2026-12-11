import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {rotatePhotos} from './sources/photo-rotation.mjs';

test('all visible cards rotate atomically every twelve hours, including when the pool is full', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'photo-rotation-'));
  const previous = process.env.DATA_DIR;
  process.env.DATA_DIR = dir;
  const seed = new DatabaseSync(join(dir, 'site.sqlite'));
  seed.exec(`CREATE TABLE records(id TEXT PRIMARY KEY,kind TEXT NOT NULL,data TEXT NOT NULL);
    INSERT INTO records VALUES('settings','settings','{}')`);
  seed.close();
  const {db} = await import('./sources/db.mjs');
  try {
    const {logEvent} = await import('./sources/events.mjs');
    const add = db.prepare("INSERT INTO records VALUES(?,'profile',?)");
    const addPhoto = db.prepare('INSERT INTO photo_pool(id,file,width,height,added_at,in_use,profile_id) VALUES(?,?,100,100,0,1,?)');
    for (let i=1; i<=4; i++) {
      const id = 'card' + i;
      add.run(id, JSON.stringify({title:id, photo:'/images/pool/t/' + i + '.jpg', visible:i!==4, link:'unchanged', order:i}));
      addPhoto.run(i, i+'.jpg', i===3 ? 'manual:'+id : String(i));
      if (i!==3) db.prepare('INSERT INTO source_profiles(escort_id,profile_id,photo_id,first_seen,last_seen,locked,detail_url) VALUES(?,?,?,0,0,?,?)')
        .run(String(i), id, i, Number(i===4), 'https://example.test/' + i);
    }
    const photos = () => db.prepare("SELECT json_extract(data,'$.photo') AS photo FROM records WHERE kind='profile' ORDER BY id").all().map(r=>r.photo);
    const event = (id, name) => logEvent(id, 'swap', name, null);
    const tick = (t, available=()=>true, log=event) => rotatePhotos(db,t,available,log);
    const start = Date.UTC(2026,0,1), interval = 12*60*60*1000;
    let before = photos();
    assert.equal(tick(start,f=>f!=='1.jpg').changed,0);
    assert.deepEqual(photos(),before);
    assert.throws(()=>tick(start,()=>true,()=>{throw Error('event failed')}),/event failed/);
    assert.deepEqual(photos(),before);
    for (let i=0; i<8; i++) {
      const t=start+i*interval;
      assert.deepEqual(tick(t),{changed:3,next:t+interval});
      const after=photos();
      assert.equal(new Set(after).size,4);
      assert.ok(after.slice(0,3).every((file,index)=>file!==before[index]));
      assert.equal(after[3],before[3]);
      assert.deepEqual(tick(t+interval-1),{next:t+interval});
      assert.deepEqual(photos(),after);
      before=after;
    }
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM source_changes WHERE kind='swap'").get().n,24);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM photo_pool WHERE in_use=1").get().n,4);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM records WHERE kind='profile' AND json_extract(data,'$.link')='unchanged'").get().n,4);
    // The midpoint spans Istanbul midnight. Earlier clicks must not decide the swap.
    const {balancePhotos} = await import('./sources/photo-balance.mjs');
    const round = Date.UTC(2026,1,1,19);
    tick(round);
    const counts=db.prepare('INSERT INTO clicks(profile_id,day,total) VALUES(?,?,?) ON CONFLICT(profile_id,day) DO UPDATE SET total=total+excluded.total');
    counts.run('card1','2026-02-01',1000);
    const mid=round+interval/2;
    const balance=(at,log=event)=>balancePhotos(db,at,()=>true,log);
    const original=photos();
    assert.equal(balance(round),mid);
    counts.run('card2','2026-02-01',2);
    counts.run('card3','2026-02-02',15);
    counts.run('card4','2026-02-02',99);
    assert.equal(balance(mid-1),mid);
    assert.deepEqual(photos(),original);
    assert.throws(()=>balance(mid,()=>{throw Error('report failed')}),/report failed/);
    assert.deepEqual(photos(),original);
    assert.equal(balance(mid),round+interval);
    const swapped=[original[2],original[1],original[0],original[3]];
    assert.deepEqual(photos(),swapped);
    balance(mid+1);
    assert.deepEqual(photos(),swapped);
    assert.equal(tick(round+interval).changed,3);
    const same=photos();
    balance(round+interval);
    balance(mid+interval);
    assert.deepEqual(photos(),same);
  } finally {
    db.close();
    if (previous===undefined) delete process.env.DATA_DIR; else process.env.DATA_DIR=previous;
    rmSync(dir,{recursive:true,force:true});
  }
});
