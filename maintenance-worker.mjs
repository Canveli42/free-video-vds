import {workerData} from 'node:worker_threads';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {compactHistory,compactProfileMetrics} from './maintenance.mjs';
import {compactMessenger} from './messenger.mjs';
import {expireRedirectLogs} from './cloak.mjs';
const {today,dataDir}=workerData;
const db=new DatabaseSync(join(dataDir,'site.sqlite'));
try {
  db.exec('PRAGMA busy_timeout=1500');
  const now=Date.now();
  for(const table of ['attempts','sessions'])db.prepare('DELETE FROM '+table+' WHERE expires<?').run(now);
  db.prepare('DELETE FROM support_daily_limits WHERE day<?').run(today);
  db.prepare('DELETE FROM source_changes WHERE created_at<?').run(now-604800000);
  db.prepare('DELETE FROM contact_opens WHERE recorded_at<?').run(now-86400000);
  db.prepare("DELETE FROM referral_daily WHERE day < date(?, '-6 days')").run(today);
  expireRedirectLogs(dataDir,today);
  for(let pass=0;pass<4;pass++){
    compactHistory(db,today,250);
    compactMessenger(db,today,250);
    compactProfileMetrics(db,today,250);
  }
} finally { db.close() }
