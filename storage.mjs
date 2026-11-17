import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
export const dataDir=resolve(process.env.DATA_DIR||'data');mkdirSync(dataDir,{recursive:true,mode:0o700});
export const db=new DatabaseSync(resolve(dataDir,'site.sqlite'));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY,kind TEXT NOT NULL,data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS visitors(id TEXT NOT NULL,day TEXT NOT NULL,last_seen INTEGER NOT NULL,PRIMARY KEY(id,day));
CREATE TABLE IF NOT EXISTS clicks(profile_id TEXT NOT NULL,day TEXT NOT NULL,total INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(profile_id,day));
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS attempts(ip TEXT PRIMARY KEY,count INTEGER NOT NULL,expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS visitors_day ON visitors(day);
CREATE INDEX IF NOT EXISTS visitors_last_seen_id ON visitors(last_seen,id);
CREATE INDEX IF NOT EXISTS clicks_day_profile_total ON clicks(day,profile_id,total);
CREATE INDEX IF NOT EXISTS sessions_expires ON sessions(expires);
CREATE INDEX IF NOT EXISTS attempts_expires ON attempts(expires);
`);
export const get=(id)=>{const r=db.prepare('SELECT data FROM records WHERE id=?').get(id);return r?JSON.parse(r.data):null};
export const put=(id,kind,value)=>db.prepare('INSERT INTO records(id,kind,data) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').run(id,kind,JSON.stringify(value));
if(!get('settings')){const seed=JSON.parse(readFileSync(new URL('./seed.json',import.meta.url)));put('settings','settings',seed.settings);for(const p of seed.profiles)put(p._id,'profile',p)}
export function gallery(){return {settings:get('settings'),profiles:db.prepare("SELECT data FROM records WHERE kind='profile'").all().map(r=>JSON.parse(r.data)).sort((a,b)=>a.order-b.order)}}
const dayFormatter = new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'});
export function dayKey(ms=Date.now()){return dayFormatter.format(new Date(ms))}
export function previousDay(day){return new Date(Date.parse(day+'T12:00:00Z')-86400000).toISOString().slice(0,10)}
export function metrics(){const now=Date.now(),today=dayKey(now),yesterday=previousDay(today);const count=(sql,...args)=>db.prepare(sql).get(...args).n;return {today:count('SELECT COUNT(*) n FROM visitors WHERE day=?',today),yesterday:count('SELECT COUNT(*) n FROM visitors WHERE day=?',yesterday),last30Minutes:count('SELECT COUNT(DISTINCT id) n FROM visitors INDEXED BY visitors_last_seen_id WHERE last_seen>?',now-1800000),activeNow:count('SELECT COUNT(DISTINCT id) n FROM visitors INDEXED BY visitors_last_seen_id WHERE last_seen>?',now-300000),asOf:new Date(now).toISOString(),lastRecordedAt:(()=>{const n=db.prepare('SELECT MAX(last_seen) n FROM visitors').get().n;return n?new Date(n).toISOString():null})()}}
export function clickStats(){const tally=day=>Object.fromEntries(db.prepare('SELECT profile_id,total FROM clicks WHERE day=?').all(day).map(r=>[r.profile_id,r.total]));const today=dayKey();return {today:tally(today),yesterday:tally(previousDay(today)),asOf:new Date().toISOString()}}
