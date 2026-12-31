#!/bin/sh
set -eu
umask 077
if [ "$(id -u)" = 0 ]; then
  echo "Run the source service as freevideo." >&2
  exit 1
fi
cd /opt/free-video
export DATA_DIR=/var/lib/free-video
exec /usr/bin/node sources/sync.mjs
