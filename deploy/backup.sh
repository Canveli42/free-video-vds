#!/bin/bash
set -euo pipefail
umask 077
exec python3 "$(dirname "$(readlink -f "$0")")/backup.py"
