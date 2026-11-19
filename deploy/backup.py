"""Consistent SQLite snapshots and deduplicated, independent upload backups."""
import datetime
from contextlib import contextmanager
import fcntl
import filecmp
import os
from pathlib import Path
import shutil
import sqlite3
import tempfile
import time


@contextmanager
def media_lock(source):
    lock = source / '.media-maintenance-lock'
    lock.mkdir(mode=0o700)
    try:
        yield
    finally:
        lock.rmdir()


def snapshot(source, destination):
    source, destination = Path(source).resolve(), Path(destination).resolve()
    destination.mkdir(parents=True, exist_ok=True, mode=0o700)
    with (destination / '.backup.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return None
        if not (source / 'site.sqlite').is_file() or not (source / 'uploads').is_dir():
            raise RuntimeError('Database or uploads directory missing; existing backups retained')
        previous = sorted(p for p in destination.glob('site-*') if p.is_dir() and not p.is_symlink())
        latest = previous[-1] if previous else None
        with media_lock(source):
            staging = Path(tempfile.mkdtemp(prefix='.incomplete-', dir=destination))
            try:
                with sqlite3.connect((source / 'site.sqlite').as_uri() + '?mode=ro', uri=True) as src:
                    with sqlite3.connect(staging / 'site.sqlite') as dst:
                        src.backup(dst, pages=256, sleep=0.1)
                        if dst.execute('PRAGMA quick_check').fetchone()[0] != 'ok':
                            raise RuntimeError('Backup database integrity check failed')
                (staging / 'uploads').mkdir()
                filecmp.clear_cache()
                for current in (source / 'uploads').rglob('*'):
                    if current.is_symlink():
                        raise RuntimeError('Unexpected upload symlink; existing backups retained')
                    relative = current.relative_to(source / 'uploads')
                    target = staging / 'uploads' / relative
                    if current.is_dir():
                        target.mkdir(parents=True, exist_ok=True)
                    elif current.is_file():
                        target.parent.mkdir(parents=True, exist_ok=True)
                        old = latest / 'uploads' / relative if latest else None
                        if old and old.is_file() and not old.is_symlink() and filecmp.cmp(current, old, shallow=False):
                            os.link(old, target)  # Link backup to backup, never to the live file.
                        else:
                            shutil.copy2(current, target)
                name = 'site-' + datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
                result = destination / name
                staging.rename(result)
            except BaseException:
                shutil.rmtree(staging)
                raise
        for old in previous:
            if old.stat().st_mtime < time.time() - 14 * 86400:
                shutil.rmtree(old)
        return result

if __name__ == '__main__':
    os.umask(0o077)
    print(snapshot(os.environ.get('DATA_DIR', '/var/lib/free-video'), os.environ.get('BACKUP_DIR', '/var/backups/free-video')) or 'Backup already running')
