#!/bin/bash
set -euo pipefail
umask 077
backup_dir=/var/backups/free-video
mkdir -p "$backup_dir"
snapshot="$backup_dir/site-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$snapshot"
sqlite3 /var/lib/free-video/site.sqlite ".backup '$snapshot/site.sqlite'"
cp -a /var/lib/free-video/uploads "$snapshot/uploads"
find "$backup_dir" -mindepth 1 -maxdepth 1 -type d -mtime +14 -exec rm -rf -- {} +
