#!/bin/sh
cd /opt/free-video
export DATA_DIR=/var/lib/free-video
# Optional notifications use TELEGRAM_TOKEN and TELEGRAM_CHAT from the service environment.
exec xvfb-run -a /usr/bin/node sources/sync.mjs
