import importlib.util
import os
from contextlib import closing, nullcontext
import json
from pathlib import Path
import sqlite3
import tempfile
import unittest
from unittest.mock import patch
spec=importlib.util.spec_from_file_location('backup',Path(__file__).with_name('backup.py'))
backup=importlib.util.module_from_spec(spec)
spec.loader.exec_module(backup)
class SnapshotTest(unittest.TestCase):
 def setUp(self):
   if os.name == 'nt':
    # Ubuntu uses fcntl; fixtures on Windows exercise all snapshot I/O except that lock.
    lock = patch.object(backup, 'exclusive_lock', side_effect=lambda _: nullcontext())
    lock.start()
    self.addCleanup(lock.stop)

 def fixture(self):
   temp = tempfile.TemporaryDirectory()
   self.addCleanup(temp.cleanup)
   root = Path(temp.name)
   source = root/'data'
   (source/'uploads').mkdir(parents=True)
   (source/'uploads/image.webp').write_bytes(b'example')
   with closing(sqlite3.connect(source/'site.sqlite')) as db:
    db.executescript("CREATE TABLE records(value); INSERT INTO records VALUES ('fixture');")
   app = root/'app'
   for relative in ('server.mjs','package.json','package-lock.json','dist/render.mjs','dist/client.js',
                    'dist/pool/t/sample.jpg','node_modules/example/index.js','public/test.txt'):
    path = app/relative
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text('fixture application file')
   for relative in ('etc/free-video.env','etc/free-video-feed.env','etc/nginx/sites-available/free-video',
                    'etc/systemd/system/free-video.service','etc/systemd/system/free-video-sync.timer',
                    'etc/systemd/system/free-video.service.d/test.conf','etc/cron.d/free-video-backup',
                    'usr/local/sbin/free-video-watchdog.py'):
    path = root/relative
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text('configuration fixture')
   return root,source,root/'backups',dict(app=app,system_root=root,status=root/'status')

 def test_full_snapshot_and_wal_are_restorable_and_verifiable(self):
   root,source,dest,options = self.fixture()
   with closing(sqlite3.connect(source/'site.sqlite')) as live:
    live.execute('PRAGMA journal_mode=WAL')
    live.execute("INSERT INTO records VALUES ('from wal')")
    live.commit()
    full = backup.snapshot(source, dest, **options)
   self.assertEqual(backup.verify(full), 'site')
   for path in ('system/etc/free-video.env','system/etc/free-video-feed.env','app/dist/pool/t/sample.jpg',
                'system/etc/systemd/system/free-video.service.d/test.conf','system/etc/cron.d/free-video-backup',
                'system/usr/local/sbin/free-video-watchdog.py','uploads/image.webp','app/node_modules/example/index.js'):
    self.assertTrue((full/path).is_file(),path)
   with closing(sqlite3.connect(full/'site.sqlite')) as restored:
    self.assertEqual(restored.execute('SELECT * FROM records').fetchall(),[('fixture',),('from wal',)])
   if os.name != 'nt':
    self.assertEqual(full.stat().st_mode & 0o777,0o700)
    self.assertEqual((full/'system/etc/free-video.env').stat().st_mode & 0o777,0o600)
   (source/'.media-maintenance-lock').mkdir()
   database = backup.snapshot(source,dest,database_only=True,**options)
   self.assertEqual(backup.verify(database),'db')
   self.assertEqual({p.name for p in database.iterdir()},{'manifest.json','site.sqlite'})
   status = json.loads((root/'status/status.json').read_text())
   self.assertEqual(set(status),{'site','db'})
   self.assertTrue(all(isinstance(n,int) for n in status.values()))
   (full/'uploads/image.webp').write_bytes(b'corrupt')
   with self.assertRaisesRegex(RuntimeError,'mismatch'):
    backup.verify(full)

 def test_low_space_and_missing_config_preserve_last_verified_status(self):
   root,source,dest,options = self.fixture()
   first = backup.snapshot(source,dest,**options)
   status = (root/'status/status.json').read_bytes()
   with patch.object(backup.shutil,'disk_usage') as usage:
    usage.return_value.free = 0
    with self.assertRaisesRegex(RuntimeError,'Insufficient disk'):
     backup.snapshot(source,dest,**options)
   (root/'etc/free-video.env').unlink()
   with self.assertRaisesRegex(RuntimeError, 'unsafe backup input'):
    backup.snapshot(source,dest,**options)
   self.assertEqual(status,(root/'status/status.json').read_bytes())
   self.assertEqual(backup.verify(first),'site')
   self.assertFalse((source/'.media-maintenance-lock').exists())
   self.assertFalse(list(dest.glob('.incomplete-*')))

 def test_prunes_only_timestamped_snapshots_of_the_successful_kind(self):
   root,source,dest,options = self.fixture()
   database = backup.snapshot(source,dest,database_only=True,**options)
   reserved = dest/'site-manual'
   reserved.mkdir()
   os.utime(reserved,(0,0))
   for _ in range(7):
    last = backup.snapshot(source,dest,**options)
   self.assertEqual(len(list(dest.glob('site-2*'))),5)
   self.assertTrue(reserved.is_dir())
   self.assertEqual(backup.verify(last),'site')
   self.assertEqual(backup.verify(database),'db')

 def test_rejects_symlinks_in_uploads(self):
   root,source,dest,options = self.fixture()
   try:
    (source/'uploads/link').symlink_to(root/'etc/free-video.env')
   except OSError:
    self.skipTest('System does not permit test symlinks')
   with self.assertRaisesRegex(RuntimeError,'symlink'):
    backup.snapshot(source,dest,**options)
   self.assertFalse(list(dest.glob('site-*')))

 def test_backups_share_only_unchanged_copies_and_remain_restorable(self):
  with tempfile.TemporaryDirectory() as root:
   source=Path(root)/'data';source.mkdir();(source/'uploads').mkdir();photo=source/'uploads'/'photo.webp';photo.write_bytes(b'original')
   with closing(sqlite3.connect(source/'site.sqlite')) as db:db.executescript("CREATE TABLE settings(value); INSERT INTO settings VALUES('first');")
   dest=Path(root)/'backup'
   (source/'.media-maintenance-lock').mkdir()
   with self.assertRaises(FileExistsError):backup.snapshot(source,dest)
   (source/'.media-maintenance-lock').rmdir()
   first=backup.snapshot(source,dest);second=backup.snapshot(source,dest)
   self.assertEqual((first/'uploads/photo.webp').stat().st_ino,(second/'uploads/photo.webp').stat().st_ino)
   self.assertNotEqual(photo.stat().st_ino,(first/'uploads/photo.webp').stat().st_ino)
   photo.write_bytes(b'changed!');third=backup.snapshot(source,dest)
   self.assertEqual((first/'uploads/photo.webp').read_bytes(),b'original');self.assertEqual((third/'uploads/photo.webp').read_bytes(),b'changed!')
   with closing(sqlite3.connect(third/'site.sqlite')) as db:self.assertEqual(db.execute('SELECT value FROM settings').fetchone()[0],'first')
   # A failed backup must not prune even expired complete backups.
   os.utime(first,(0,0));(source/'site.sqlite').unlink()
   with self.assertRaises(RuntimeError):backup.snapshot(source,dest)
   self.assertTrue(first.exists())
if __name__=='__main__':unittest.main()
