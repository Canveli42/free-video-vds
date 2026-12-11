import {existsSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {db} from './db.mjs';
import {logEvent} from './events.mjs';
import {rotatePhotos} from './photo-rotation.mjs';

function sourceSyncRunning(lock) {
  let pid;
  try { pid = Number(readFileSync(lock, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return false; throw error; }
  if (!Number.isSafeInteger(pid) || pid <= 0) return false;
  try { process.kill(pid, 0); return true; }
  catch (error) { return error.code !== 'ESRCH'; }
}

export function schedulePhotoRotation(dataDir) {
  const lock = resolve(dataDir, '.source-sync-lock');
  const folder = resolve('public/images/pool/t');
  function tick() {
    let next = Date.now() + 60000;
    try {
      if (!sourceSyncRunning(lock)) {
        const result = rotatePhotos(db, Date.now(), file => existsSync(resolve(folder, file)),
          (owner, name) => logEvent(owner, 'swap', name, null));
        next = result.next;
        if (result.changed) console.log('Photo rotation:', result.changed, 'profiles');
      }
    } catch (error) { console.error('Photo rotation:', error.message); }
    setTimeout(tick, Math.max(1000, next - Date.now())).unref();
  }
  setTimeout(tick, 1000).unref();
}
