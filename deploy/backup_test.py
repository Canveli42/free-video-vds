import importlib.util
import os
from pathlib import Path
import sqlite3
import tempfile
import unittest
spec=importlib.util.spec_from_file_location('backup',Path(__file__).with_name('backup.py'))
backup=importlib.util.module_from_spec(spec)
spec.loader.exec_module(backup)
class SnapshotTest(unittest.TestCase):
 def test_backups_share_only_unchanged_copies_and_remain_restorable(self):
  with tempfile.TemporaryDirectory() as root:
   source=Path(root)/'data';source.mkdir();(source/'uploads').mkdir();photo=source/'uploads'/'photo.webp';photo.write_bytes(b'original')
   with sqlite3.connect(source/'site.sqlite') as db:db.execute('CREATE TABLE settings(value)');db.execute("INSERT INTO settings VALUES('first')")
   dest=Path(root)/'backup'
   (source/'.media-maintenance-lock').mkdir()
   with self.assertRaises(FileExistsError):backup.snapshot(source,dest)
   (source/'.media-maintenance-lock').rmdir()
   first=backup.snapshot(source,dest);second=backup.snapshot(source,dest)
   self.assertEqual((first/'uploads/photo.webp').stat().st_ino,(second/'uploads/photo.webp').stat().st_ino)
   self.assertNotEqual(photo.stat().st_ino,(first/'uploads/photo.webp').stat().st_ino)
   photo.write_bytes(b'changed!');third=backup.snapshot(source,dest)
   self.assertEqual((first/'uploads/photo.webp').read_bytes(),b'original');self.assertEqual((third/'uploads/photo.webp').read_bytes(),b'changed!')
   with sqlite3.connect(third/'site.sqlite') as db:self.assertEqual(db.execute('SELECT value FROM settings').fetchone()[0],'first')
   # A failed backup must not prune even expired complete backups.
   os.utime(first,(0,0));(source/'site.sqlite').unlink()
   with self.assertRaises(RuntimeError):backup.snapshot(source,dest)
   self.assertTrue(first.exists())
if __name__=='__main__':unittest.main()
