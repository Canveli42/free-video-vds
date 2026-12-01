# Performance and storage maintenance

Asset URL hashes are computed once at server startup. Deployments must restart the service (the GitHub workflow already does).

The visitors date and recent-activity covering indexes avoid whole-history scans for admin metrics. Click and expiry lookups are also indexed. No public layout or counting intervals changed.

Once every ten minutes, at most 1,000 visitor rows and 1,000 traffic-source rows older than today and the previous two Istanbul calendar days are compacted transactionally into `visitor_daily_archive` and `source_daily_archive`. Daily totals are preserved; old per-browser detail is intentionally discarded. Seven-day traffic reports combine live rows and archived daily source totals, including during partial compaction. Freed SQLite pages can be reused; this does not run a blocking VACUUM or promise an immediate smaller database file.

New photo uploads are named by their processed WebP SHA-256 content, so identical processed uploads share a file. Existing images and URLs remain untouched; unreferenced legacy photos are not automatically deleted.

`deploy/backup.sh` now calls `backup.py`, using Python's online SQLite backup API. Unchanged image files share hard links between completed backups, never with live uploads. Changed images get independent copies. Backups are staged and only marked complete after success; five-day expiry occurs only after a successful new backup. The lock prevents overlapping runs. This reduces duplicate backup space without deleting live images.

## Backup activation on the VDS

Deployment updates the script but does not install a root schedule. Check the actual existing backup schedule before adding another one. The existing root cron at 05:15 Istanbul local time invokes `/bin/bash /opt/free-video/deploy/backup.sh`. Defaults: data `/var/lib/free-video`, backups `/var/backups/free-video`. `DATA_DIR` and `BACKUP_DIR` may override these paths. Keep backup snapshots immutable because unchanged files share inodes. The configured five-day retention is applied only after another successful backup. Local-only backups do not protect against total disk loss.

The authenticated Casper panel reports CPU, memory, available disk, SQLite file size and the latest successful scheduled backup recorded in /var/log/free-video-backup.log. Resource warnings are advisory only; existing systemd restart policy is unchanged. The existing Ubuntu logrotate and sysstat timers remain in place. No second backup scheduler is created.

Validation: `npm run build && npm test` and `python3 deploy/backup_test.py`. Tests cover real HTTP routes, auth, duplicate uploads, metrics, query plans, compaction rollback, count preservation and independent backup restoration.

## Automatic upload cleanup

`upload-maintenance.mjs` runs one minute after startup and hourly thereafter. It scans only generated UUID/SHA256 `.webp` files directly inside DATA_DIR/uploads; legacy public/images, blog assets, subdirectories, unknown names and symlinks are excluded. All JSON record values (including hidden profiles and ad settings), compiled blog data and required release source assets protect referenced uploads. Missing settings, malformed records or unavailable source files abort cleanup.

An unreferenced file is marked in SQLite without moving it, preserving its URL during the seven-day grace period. Reselecting or reuploading resets the grace period. Deletion requires seven days since marking, an unchanged file signature, an old enough modification time, and a fresh record-reference check immediately before unlink. At most 100 files are deleted per hourly tick. Daily backups retain their independent copies until normal expiry.

Backup and cleanup share DATA_DIR/.media-maintenance-lock so backup snapshots cannot lose a photo to concurrent cleanup. A process crash can leave this directory behind: both tasks fail closed instead of guessing; after confirming neither is running, an administrator can remove the empty stale directory. Network configuration is not modified.
