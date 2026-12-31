#!/bin/sh
set -e
B=/root/backups
D=/var/lib/free-video
mkdir -p "$B"
F="$B/site-$(date +%F).sqlite"
rm -f "$F"
cd /opt/free-video
DATA_DIR="$D" B="$F" node -e 'import("./storage.mjs").then(m=>{m.db.exec("VACUUM INTO '\''"+process.env.B+"'\''")})'
tar czf "$B/uploads-$(date +%F).tgz" -C "$D" uploads
find "$B" -maxdepth 1 -type f \( -name 'site-????-??-??.sqlite' -o -name 'uploads-????-??-??.tgz' \) -mtime +14 -delete
echo "yedek: $F"
