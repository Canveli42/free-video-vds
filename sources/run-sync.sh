#!/bin/sh
cd /opt/free-video
export DATA_DIR=/var/lib/free-video
exec xvfb-run -a /usr/bin/node sources/sync.mjs
