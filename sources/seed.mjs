import {readdirSync,mkdirSync,renameSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {db} from './db.mjs';

const dataDir=resolve(process.env.DATA_DIR||'data');
const incoming=resolve('data/pool/incoming');
const live=resolve('public/images/pool');
const thumbs=resolve('public/images/pool/t');
for(const d of [live,thumbs]) mkdirSync(d,{recursive:true,mode:0o755});

const W=800,H=1000,TW=289,TH=351;
const has=db.prepare('SELECT 1 FROM photo_pool WHERE file=?');
const ins=db.prepare('INSERT INTO photo_pool(file,width,height,added_at) VALUES(?,?,?,?)');

let added=0,skipped=0;
for(const name of readdirSync(incoming).filter(f=>/\.jpe?g$/i.test(f)).sort()){
 if(has.get(name)){rmSync(join(incoming,name));skipped++;continue}
 const src=join(incoming,name);
 execFileSync('convert',[src,'-auto-orient','-resize',`${W}x${H}^`,'-gravity','north','-crop',`${W}x${H}+0+0`,'+repage','-strip','-quality','88',join(live,name)]);
 execFileSync('convert',[join(live,name),'-resize',`${TW}x${TH}^`,'-gravity','north','-crop',`${TW}x${TH}+0+0`,'+repage','-strip','-quality','85',join(thumbs,name)]);
 ins.run(name,W,H,Date.now());
 rmSync(src);
 added++;
}

const total=db.prepare('SELECT COUNT(*) n FROM photo_pool').get().n;
const free=db.prepare('SELECT COUNT(*) n FROM photo_pool WHERE in_use=0').get().n;
console.log(`eklendi ${added}, atlandı ${skipped}`);
console.log(`havuz ${total} kayıt, ${free} boşta`);
if(free<40)console.log('UYARI: boş foto 40 altında');
