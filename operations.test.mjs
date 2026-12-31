import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {backupLogInfo,backupStatusInfo,createOperations} from './operations.mjs';
test('backup reports the last successful local snapshot, not errors',()=>{
 const root=mkdtempSync(join(tmpdir(),'free-video-ops-'));
 try{
  const file=join(root,'backup.log');
  writeFileSync(file,'/var/backups/free-video/site-20261130T021501792439Z\nerror: failed to create /var/backups/free-video/site-20261201T021501792439Z\n');
  assert.deepEqual(backupLogInfo(file),{logAvailable:true,lastBackup:'2026-11-30T02:15:01.792Z',retentionDays:5});
  assert.equal(backupLogInfo(join(root,'missing')).logAvailable,false);
 }finally{rmSync(root,{recursive:true,force:true})}
});
test('verified site and database backups are tracked independently without exposing metadata',()=>{
 const root=mkdtempSync(join(tmpdir(),'free-video-backup-status-'));
 const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE records(id TEXT)');
 const status=join(root,'status.json'),log=join(root,'missing');
 const now=Date.parse('2026-01-04T09:00:00Z');
 try{
  writeFileSync(status,JSON.stringify({site:now,db:now-36*3600000,extra:'fixture-only'}));
  const operations=createOperations({dataDir:root,db,backupLog:log,backupStatus:status,now:()=>now});
  try{
   const data=operations.status();
   assert.equal(data.backup.lastBackup,'2026-01-04T09:00:00.000Z');
   assert.equal(data.backup.lastDatabaseBackup,'2026-01-02T21:00:00.000Z');
   assert.equal(data.backup.verified,true);
   assert.equal(JSON.stringify(data).includes('fixture-only'),false);
   assert.ok(data.warnings.some(message=>message.includes('Ayrı veritabanı')));
   assert.ok(!data.warnings.some(message=>message.includes('tam site')));
  }finally{operations.stop()}
  writeFileSync(status,'invalid');
  assert.equal(backupStatusInfo(status,log).verified,false);
 }finally{db.close();rmSync(root,{recursive:true,force:true})}
});
test('resource monitor reports database health without exposing paths',()=>{
 const root=mkdtempSync(join(tmpdir(),'free-video-ops-'));const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE records(id TEXT)');
 const ops=createOperations({db,dataDir:root,backupLog:join(root,'missing'),backupStatus:join(root,'missing-status')});
 try{const status=ops.status();assert.equal(status.dbOk,true);assert.equal(status.backup.retentionDays,5);assert.equal(status.backup.logAvailable,false);assert.equal(typeof status.memoryTotal,'number');assert(!JSON.stringify(status).includes(root));}
 finally{ops.stop();db.close();rmSync(root,{recursive:true,force:true})}
});

test('storage panel reports counts and sizes without exposing content',()=>{
 const root=mkdtempSync(join(tmpdir(),'free-video-usage-'));
 const db=new DatabaseSync(':memory:');
 db.exec("CREATE TABLE records(id TEXT);CREATE TABLE support_messages(body TEXT);INSERT INTO support_messages VALUES('private');CREATE TABLE source_notification_queue(id INTEGER)");
 mkdirSync(join(root,'cloak'));
 writeFileSync(join(root,'cloak','2026-12-13.jsonl'),'private');
 writeFileSync(join(root,'cloak','other.txt'),'ignored');
 const ops=createOperations({db,dataDir:root,backupLog:join(root,'missing')});
 try{
  const {usage}=ops.status();
  assert.equal(usage.logFiles,1);assert.equal(usage.logBytes,7);
  assert.equal(usage.pending,0);assert.equal(usage.support,1);
  assert.equal(usage.visitors,null);
  assert.ok(!JSON.stringify(usage).includes('private'));
 }finally{ops.stop();db.close();rmSync(root,{recursive:true,force:true})}
});
