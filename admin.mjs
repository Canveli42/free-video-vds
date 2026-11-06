import {readFileSync} from 'node:fs';
import {randomBytes,scryptSync} from 'node:crypto';
import {put,db} from './storage.mjs';
const username=process.argv[2]||'admin';
if(!/^[a-zA-Z0-9_.-]{3,64}$/.test(username))throw Error('Kullanıcı adı 3–64 harf/rakam olmalı.');
// Read password from stdin, never command-line arguments or shell history.
const password=readFileSync(0,'utf8').trimEnd();
if(password.length<12||password.length>128)throw Error('Şifre 12–128 karakter olmalı.');
const salt=randomBytes(16).toString('hex');
put('auth','private',{username,salt,hash:scryptSync(password,salt,64).toString('hex')});db.prepare('DELETE FROM sessions').run();console.log('Yönetici hesabı ayarlandı.');
