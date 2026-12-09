#!/bin/sh
cd /opt/free-video
export DATA_DIR=/var/lib/free-video
export TELEGRAM_TOKEN=9025341959:AAEU94CeZSZpX1eQmBtep1bqLG5cxTQ_P5Q
export TELEGRAM_CHAT=1230010893
exec xvfb-run -a /usr/bin/node sources/sync.mjs
