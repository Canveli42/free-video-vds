import {randomBytes,scrypt} from 'node:crypto';
import {promisify} from 'node:util';
import {db,get,put} from '../storage.mjs';
const pw=process.argv[2];
if(!pw||pw.length<8||pw.length>128){console.error('Kullanim: node sources/passwd.mjs "yeni-sifre"  (8-128 karakter)');process.exit(1)}
const cur=get('auth')||{username:'casper'};
const salt=randomBytes(16).toString('hex');
const hash=(await promisify(scrypt)(pw,salt,64)).toString('hex');
put('auth','auth',{username:cur.username||'casper',salt,hash});
const removed=db.prepare('DELETE FROM sessions').run();
console.log('Sifre guncellendi. Kullanici: '+(cur.username||'casper')+' · kapatilan oturum: '+(removed.changes||0));
