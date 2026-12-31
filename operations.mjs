import {cpus,totalmem,freemem} from 'node:os';
import {readdirSync,readFileSync,statSync,statfsSync,openSync,readSync,closeSync,fstatSync} from 'node:fs';
import {join} from 'node:path';
const MINUTE=60000;
const pct=(used,total)=>total>0?Math.max(0,Math.min(100,Math.round(100*used/total))):null;
function cpuTicks(){let total=0,idle=0;for(const c of cpus()){for(const v of Object.values(c.times))total+=v;idle+=c.times.idle}return {total,idle}}
function availableMemory(){try{const match=readFileSync('/proc/meminfo','utf8').match(/^MemAvailable:\s+(\d+)\s+kB/m);if(match)return Number(match[1])*1024}catch{}return freemem()}
export function backupLogInfo(path){
 try{
  const fd=openSync(path,'r');let text;
  try{const file=fstatSync(fd);const length=Math.min(file.size,16384);const buffer=Buffer.alloc(length);const n=readSync(fd,buffer,0,length,file.size-length);text=buffer.subarray(0,n).toString('utf8')}finally{closeSync(fd)}
  const matches=[...text.matchAll(/^\/var\/backups\/free-video\/site-(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(\d{6})Z\s*$/gm)];
  const m=matches.at(-1);
  const at=m?Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6],+m[7].slice(0,3)):null;
  return {logAvailable:true,lastBackup:at===null?null:new Date(at).toISOString(),retentionDays:5};
 }catch{return {logAvailable:false,lastBackup:null,retentionDays:5}}
}
// Only the root-owned helper emits this summary, after verifying and committing
// a snapshot. An older log entry cannot establish that all site assets exist.
export function backupStatusInfo(path, log) {
 try {
  if(statSync(path).size>1024)throw Error();
  const data=JSON.parse(readFileSync(path,'utf8'));
  const at=n=>Number.isSafeInteger(n)&&n>0&&Number.isFinite(new Date(n).getTime())?new Date(n).toISOString():null;
  return {logAvailable:true,lastBackup:at(data.site),lastDatabaseBackup:at(data.db),retentionDays:5,verified:!!at(data.site)};
 } catch {
  return {...backupLogInfo(log),verified:false,lastDatabaseBackup:null};
 }
}
// Only return aggregate counts and file sizes. Never read log or message contents.
function usageSnapshot(db,dataDir){
 const count=table=>{try{return db.prepare('SELECT COUNT(*) AS n FROM '+table).get().n}catch{return null}};
 let logBytes=null,logFiles=null;
 const directory=join(dataDir,'cloak');
 try{
  const files=readdirSync(directory,{withFileTypes:true}).filter(f=>f.isFile()&&/^\d{4}-\d{2}-\d{2}\.jsonl$/.test(f.name));
  logBytes=files.reduce((total,f)=>total+statSync(join(directory,f.name)).size,0);
  logFiles=files.length;
 }catch(err){if(err.code==='ENOENT'){logBytes=0;logFiles=0}}
 return {logBytes,logFiles,support:count('support_messages'),pending:count('source_notification_queue'),
   visitors:count('visitors'),entries:count('traffic_entries'),referrals:count('referral_daily')};
}
export function createOperations({dataDir,db,backupLog='/var/log/free-video-backup.log',backupStatus='/var/lib/free-video-backup/status.json',now=()=>Date.now()}){
 let prev=cpuTicks(),cpu=null,report=null,usage=null,usageAt=0;
 const fileSize=path=>{try{return statSync(path).size}catch{return 0}};
 function sample(){
  const at=now(),fresh=cpuTicks(),delta=fresh.total-prev.total;
  if(delta>=100)cpu=pct(delta-(fresh.idle-prev.idle),delta);
  prev=fresh;
  const memoryTotal=totalmem(),memory=pct(memoryTotal-availableMemory(),memoryTotal);
  let disk=null,diskFree=null,diskTotal=null,dbOk=false;const warnings=[],critical=[];
  try{const fs=statfsSync(dataDir);diskTotal=fs.blocks*fs.bsize;diskFree=fs.bavail*fs.bsize;disk=pct(diskTotal-diskFree,diskTotal);if(disk>=85)warnings.push('Disk kullanımı yüksek.');if(disk>=95)critical.push('Disk kritik seviyede.')}catch{warnings.push('Disk durumu okunamadı.')}
  if(cpu!==null&&cpu>=85)warnings.push('CPU kullanımı yüksek.');
  if(memory!==null&&memory>=90)warnings.push('RAM kullanımı yüksek.');
  try{db.prepare('SELECT 1 FROM records LIMIT 1').get();dbOk=true}catch{critical.push('Veritabanı okunamadı.')}
  if(!usage||at-usageAt>=5*MINUTE){usage=usageSnapshot(db,dataDir);usageAt=at}
  if(usage.logBytes>=1024**3)warnings.push('Yönlendirme günlükleri 1 GB düzeyine ulaştı. Saklama süresini kontrol et.');
  if(usage.pending>=1000)warnings.push('Gönderilmeyi bekleyen en az 1.000 bildirim var.');
  const backup=backupStatusInfo(backupStatus,backupLog);
  const delayed=stamp=>!stamp||Date.parse(stamp)>at+5*MINUTE||at-Date.parse(stamp)>30*60*MINUTE;
  if(!backup.logAvailable)warnings.push('Yerel yedekleme günlüğü okunamadı.');
  if(!backup.verified||delayed(backup.lastBackup))warnings.push('Doğrulanmış tam site yedeği gecikmiş veya bulunamadı.');
  if(delayed(backup.lastDatabaseBackup))warnings.push('Ayrı veritabanı yedeği gecikmiş veya bulunamadı.');
  report={at:new Date(at).toISOString(),status:critical.length?'critical':warnings.length?'warning':'ok',cpu,memory,disk,memoryTotal,diskFree,diskTotal,dbBytes:fileSize(join(dataDir,'site.sqlite'))+fileSize(join(dataDir,'site.sqlite-wal')),dbOk,backup,usage,warnings:[...new Set([...critical,...warnings])]};
  return report;
 }
 sample();
 const timer=setInterval(sample,MINUTE);timer.unref();
 return {status:()=>report,stop:()=>clearInterval(timer)};
}
