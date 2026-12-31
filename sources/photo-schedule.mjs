import {existsSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {db} from './db.mjs';
import {logEvent} from './events.mjs';
import {approvedRotation,rotatePhotos} from './photo-rotation.mjs';

import {balancePhotos} from './photo-balance.mjs';
import {manualProfiles} from '../manual-models.mjs';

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
  const bundled = resolve('dist/pool/t');
  function tick() {
    let next = Date.now() + 60000;
    try {
      if (!sourceSyncRunning(lock)) {
        const now = Date.now();
        const available = file => existsSync(resolve(folder, file)) || existsSync(resolve(bundled, file));
        const result = rotatePhotos(db, now, available, (owner, name) => logEvent(owner, 'swap', name, null), approvedRotation);
        // If a source import reclaimed a manual image, resolve that before
        // snapshotting any eligible photo IDs for the shared balance round.
        try { manualProfiles(db,[],available,now); }
        catch (error) { console.error('Manual photo refresh failed',error.code || 'manual-photos'); }
        next = Math.min(result.next, balancePhotos(db, now, available,
          (owner, name) => logEvent(owner, 'swap', name, '6 saatlik tıklama dengesi'), approvedRotation));
        if (result.changed) console.log('Photo rotation:', result.changed, 'profiles');
      }
    } catch (error) { console.error('Photo rotation:', error.message); }
    setTimeout(tick, Math.max(1000, next - Date.now())).unref();
  }
  setTimeout(tick, 1000).unref();
}
