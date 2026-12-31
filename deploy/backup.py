#!/usr/bin/python3 -I
"""Install as a root-owned copy in /usr/local/sbin and run with python3 -I.
Never import or run application code. A successful snapshot can be verified offline.
"""
import argparse
from contextlib import closing, contextmanager, nullcontext
import datetime
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import stat
import tempfile
import time

DATA = Path('/var/lib/free-video')
APP = Path('/opt/free-video')
BACKUPS = Path('/var/backups/free-video')
STATUS = Path('/var/lib/free-video-backup')
STAMP = '%Y%m%dT%H%M%S%fZ'
SNAPSHOT = re.compile(r'(site|db)-\d{8}T\d{12}Z')
RETENTION_DAYS = 5
MIN_FREE = 256 * 1024 ** 2


def private_directory(path, mode=0o700):
    path.mkdir(parents=True, exist_ok=True, mode=mode)
    info = path.lstat()
    if not stat.S_ISDIR(info.st_mode) or (hasattr(os, 'geteuid') and info.st_uid != os.geteuid()):
        raise RuntimeError('Untrusted backup directory')
    path.chmod(mode)


@contextmanager
def exclusive_lock(destination):
    import fcntl
    fd = os.open(destination / '.backup.lock', os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW, 0o600)
    try:
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        yield
    finally:
        os.close(fd)


@contextmanager
def media_lock(source):
    lock = source / '.media-maintenance-lock'
    lock.mkdir(mode=0o700)
    try:
        yield
    finally:
        lock.rmdir()


def regular(path):
    if not path.is_file() or path.is_symlink():
        raise RuntimeError('Missing or unsafe backup input: ' + path.name)
    return path


def tree(directory, *, app=False):
    if directory.is_symlink() or not directory.is_dir():
        raise RuntimeError('Missing or unsafe directory: ' + directory.name)
    for path in directory.iterdir():
        if app and (path.name in {'.git', '.cache', '__pycache__'} or
                    (directory.name == 'node_modules' and path.name == '.bin')):
            continue
        if path.is_symlink():
            raise RuntimeError('Unexpected symlink in snapshot tree')
        if path.is_dir():
            yield from tree(path, app=app)
        else:
            yield regular(path)


def configuration(root):
    yield regular(root / 'etc/free-video.env')
    feed = root / 'etc/free-video-feed.env'
    if feed.exists():
        yield regular(feed)
    nginx = root / 'etc/nginx/sites-available/free-video'
    enabled = root / 'etc/nginx/sites-enabled/free-video'
    if enabled.is_file() and not enabled.is_symlink():
        nginx = enabled
    yield regular(nginx)
    yield regular(root / 'etc/systemd/system/free-video.service')
    for pattern in ('etc/systemd/system/free-video*.service', 'etc/systemd/system/free-video*.timer',
                    'etc/systemd/system/free-video*.d/*.conf', 'etc/cron.d/free-video*',
                    'usr/local/sbin/free-video-*.py'):
        for path in root.glob(pattern):
            if path.name != 'free-video.service':
                yield regular(path)


def upload_files(source):
    uploads = source / 'uploads'
    for path in tree(uploads):
        yield Path('uploads') / path.relative_to(uploads), path


def site_files(app, system_root):
    if app is not None:
        for required in ('server.mjs', 'package.json', 'package-lock.json', 'dist/render.mjs', 'dist/client.js'):
            regular(app / required)
        for path in tree(app, app=True):
            yield Path('app') / path.relative_to(app), path
        for path in configuration(system_root):
            yield Path('system') / path.relative_to(system_root), path


def digest(path, target=None):
    # Fail on replaced files, special devices and final-component symlinks.
    flags = os.O_RDONLY | getattr(os, 'O_NOFOLLOW', 0) | getattr(os, 'O_NONBLOCK', 0)
    if path.is_symlink():
        raise RuntimeError('Unexpected symlink')
    with os.fdopen(os.open(path, flags), 'rb') as file:
        info = os.fstat(file.fileno())
        if not stat.S_ISREG(info.st_mode):
            raise RuntimeError('Not a regular file')
        h = hashlib.sha256()
        while True:
            chunk = file.read(1024 * 1024)
            if not chunk:
                break
            h.update(chunk)
            if target:
                target.write(chunk)
        end = os.fstat(file.fileno())
        if info.st_size != end.st_size or info.st_mtime_ns != end.st_mtime_ns:
            raise RuntimeError('File changed during backup')
        return {'sha256': h.hexdigest(), 'size': info.st_size}


def copy_file(current, target, old):
    target.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    executable = bool(current.stat().st_mode & 0o111)
    if old and not old.is_symlink() and old.is_file() and old.stat().st_size == current.stat().st_size:
        if bool(old.stat().st_mode & 0o111) == executable:
            existing = digest(old)
            if existing == digest(current):
                os.link(old, target)  # Never link to a live file.
                return existing
    with target.open('xb') as output:
        record = digest(current, output)
    target.chmod(0o700 if executable else 0o600)
    return record


def copy_database(source, target):
    # SQLite online backup includes committed WAL transactions without copying
    # the live journal files or stopping the application.
    with closing(sqlite3.connect(source.as_uri() + '?mode=ro', uri=True)) as src:
        with closing(sqlite3.connect(target)) as dst:
            src.backup(dst, pages=256, sleep=0.1)
            dst.execute('PRAGMA journal_mode=DELETE').fetchone()
    target.chmod(0o600)


def verify(folder):
    if folder.is_symlink() or not folder.is_dir():
        raise RuntimeError('Invalid backup directory')
    manifest = json.loads(regular(folder / 'manifest.json').read_text(encoding='utf8'))
    if manifest.get('version') != 1 or manifest.get('kind') not in ('site', 'db', 'data'):
        raise RuntimeError('Invalid backup manifest')
    expected = manifest['files']
    actual = {path.relative_to(folder).as_posix(): path for path in tree(folder)
              if path != folder / 'manifest.json'}
    if expected.keys() != actual.keys() or 'site.sqlite' not in actual:
        raise RuntimeError('Backup file list mismatch')
    if manifest['kind'] == 'site' and not {'app/server.mjs', 'app/dist/render.mjs',
                                           'system/etc/free-video.env'} <= expected.keys():
        raise RuntimeError('Incomplete site backup')
    if manifest['kind'] != 'db' and not (folder / 'uploads').is_dir():
        raise RuntimeError('Backup uploads directory missing')
    for name, path in actual.items():
        if digest(path) != expected[name]:
            raise RuntimeError('Backup content mismatch: ' + name)
    uri = actual['site.sqlite'].as_uri() + '?mode=ro&immutable=1'
    with closing(sqlite3.connect(uri, uri=True)) as db:
        if db.execute('PRAGMA integrity_check').fetchall() != [('ok',)]:
            raise RuntimeError('Database integrity check failed')
        if not db.execute("SELECT 1 FROM sqlite_master WHERE type='table' LIMIT 1").fetchone():
            raise RuntimeError('Empty database')
    return manifest['kind']


def publish_status(directory, kind, at):
    # A small, root-owned status file lets the unprivileged panel show health
    # without granting it access to any snapshot, manifest, log or environment.
    private_directory(directory, 0o755)
    path = directory / 'status.json'
    previous = {}
    if path.exists() and not path.is_symlink():
        try:
            previous = json.loads(path.read_text(encoding='utf8'))
        except ValueError:
            pass
    data = {k: previous[k] for k in ('site', 'db') if isinstance(previous, dict)
            and isinstance(previous.get(k), int)}
    data[kind] = int(at.timestamp() * 1000)
    with tempfile.NamedTemporaryFile('w', dir=directory, delete=False) as tmp:
        json.dump(data, tmp)
        tmp.flush()
        os.fsync(tmp.fileno())
    os.chmod(tmp.name, 0o644)
    os.replace(tmp.name, path)


def snapshot(source, destination, *, app=None, system_root=Path('/'), database_only=False, status=None):
    source, destination = Path(source).absolute(), Path(destination).absolute()
    private_directory(destination)
    kind = 'db' if database_only else ('site' if app else 'data')
    prefix = 'db-' if database_only else 'site-'
    with exclusive_lock(destination):
        if source.is_symlink():
            raise RuntimeError('Unsafe source directory')
        database = regular(source / 'site.sqlite')
        for suffix in ('-wal', '-shm', '-journal'):
            if Path(str(database) + suffix).is_symlink():
                raise RuntimeError('Unsafe SQLite sidecar')
        previous = sorted(p for p in destination.glob(prefix + '*')
                          if SNAPSHOT.fullmatch(p.name) and not p.is_symlink() and p.is_dir())
        latest = previous[-1] if previous else None
        staging = Path(tempfile.mkdtemp(prefix='.incomplete-', dir=destination))
        try:
            with nullcontext() if database_only else media_lock(source):
                files = [] if database_only else list(site_files(app, system_root))
                required = database.stat().st_size + sum(path.stat().st_size for _, path in files)
                if not database_only:
                    required += sum(path.stat().st_size for _, path in upload_files(source))
                wal = source / 'site.sqlite-wal'
                if wal.exists():
                    required += wal.stat().st_size
                if shutil.disk_usage(destination).free < required + MIN_FREE:
                    raise RuntimeError('Insufficient disk space; existing backups retained')
                copy_database(database, staging / 'site.sqlite')
                records = {'site.sqlite': digest(staging / 'site.sqlite')}
                if not database_only:
                    (staging / 'uploads').mkdir(mode=0o700)
                    # Capture files after the DB boundary so a concurrently
                    # committed upload referenced by the snapshot is included.
                    files.extend(upload_files(source))
                for relative, path in files:
                    old = latest / relative if latest else None
                    records[relative.as_posix()] = copy_file(path, staging / relative, old)
            manifest = {'version': 1, 'kind': kind, 'files': records}
            (staging / 'manifest.json').write_text(json.dumps(manifest, sort_keys=True), encoding='utf8')
            verify(staging)
            now = datetime.datetime.now(datetime.timezone.utc)
            result = destination / (prefix + now.strftime(STAMP))
            staging.rename(result)
        except BaseException:
            shutil.rmtree(staging)
            raise
        # Prune only our timestamped directories after successful verification.
        cutoff = time.time() - RETENTION_DAYS * 86400
        for index, old in enumerate(reversed(previous), 1):
            if index >= RETENTION_DAYS or old.stat().st_mtime < cutoff:
                shutil.rmtree(old)
        if status:
            publish_status(status, kind, now)
        return result


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--database-only', action='store_true')
    group.add_argument('--verify', type=Path)
    args = parser.parse_args()
    if args.verify:
        if args.verify.parent != BACKUPS or not SNAPSHOT.fullmatch(args.verify.name):
            parser.error('Pass an absolute snapshot directory under ' + str(BACKUPS))
        print('Verified', verify(args.verify))
        return
    print(snapshot(DATA, BACKUPS, app=APP, database_only=args.database_only, status=STATUS))


if __name__ == '__main__':
    main()
