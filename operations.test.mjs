import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {backupLogInfo,createOperations} from './operations.mjs';
test('backup reports the last successful local snapshot, not errors',()=>{
 const root=mkdtempSync(join(tmpdir(),'free-video-ops-'));
 try{
  const file=join(root,'backup.log');
  writeFileSync(file,'/var/backups/free-video/site-20261130T021501792439Z\nerror: failed to create /var/backups/free-video/site-20261201T021501792439Z\n');
  assert.deepEqual(backupLogInfo(file),{logAvailable:true,lastBackup:'2026-11-30T02:15:01.792Z',retentionDays:5});
  assert.equal(backupLogInfo(join(root,'missing')).logAvailable,false);
 }finally{rmSync(root,{recursive:true,force:true})}
});
test('resource monitor reports database health without exposing paths',()=>{
 const root=mkdtempSync(join(tmpdir(),'free-video-ops-'));const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE records(id TEXT)');
 const ops=createOperations({db,dataDir:root,backupLog:join(root,'missing')});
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
