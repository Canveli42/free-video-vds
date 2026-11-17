# Performance and storage maintenance

Asset URL hashes are computed once at server startup. Deployments must restart the service (the GitHub workflow already does).

The visitors date and recent-activity covering indexes avoid whole-history scans for admin metrics. Click and expiry lookups are also indexed. No public layout or counting intervals changed.

Once per hour, at most 1,000 visitor rows and 1,000 traffic-source rows older than 365 days are compacted transactionally into `visitor_daily_archive` and `source_daily_archive`. Daily totals are preserved; old per-browser detail is intentionally discarded. Recent dashboards are unchanged. Freed SQLite pages can be reused; this does not run a blocking VACUUM or promise an immediate smaller database file.

New photo uploads are named by their processed WebP SHA-256 content, so identical processed uploads share a file. Existing images and URLs remain untouched; unreferenced legacy photos are not automatically deleted.

`deploy/backup.sh` now calls `backup.py`, using Python's online SQLite backup API. Unchanged image files share hard links between completed backups, never with live uploads. Changed images get independent copies. Backups are staged and only marked complete after success; 14-day expiry occurs only after a successful new backup. The lock prevents overlapping runs. This reduces duplicate backup space without deleting live images.

## Backup activation on the VDS

Deployment updates the script but does not install a root schedule. Check the actual existing backup schedule before adding another one. A root cron or timer should invoke `/bin/bash /opt/free-video/deploy/backup.sh`. Defaults: data `/var/lib/free-video`, backups `/var/backups/free-video`. `DATA_DIR` and `BACKUP_DIR` may override these paths. Keep backup snapshots immutable because unchanged files share inodes. Off-server backups remain a separate requirement.

Validation: `npm run build && npm test` and `python3 deploy/backup_test.py`. Tests cover real HTTP routes, auth, duplicate uploads, metrics, query plans, compaction rollback, count preservation and independent backup restoration.
