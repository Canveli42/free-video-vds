#!/bin/sh
set -eu
umask 077
exec /usr/bin/python3 -I /usr/local/sbin/free-video-backup.py --database-only
