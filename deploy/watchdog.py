#!/usr/bin/env python3
"""Conservative local service and network recovery for the Free Video VDS.
Installed as a reviewed root-owned copy, not executed from the deployment tree.
"""
import json
import os
import re
import subprocess
import time
from pathlib import Path

STATE = Path('/var/lib/free-video-watchdog/state.json')
PAUSE = Path('/etc/free-video-watchdog.disabled')
MEDIA_LOCK = Path('/var/lib/free-video/.media-maintenance-lock')
DOMAIN = 'freevideochatlive.com'
SERVICE_COOLDOWN = 600
REBOOT_COOLDOWN = 12 * 3600
NETWORK_FAILURES = 5
SERVICE_FAILURES = 3

def command(args, timeout=12):
    try:
        result = subprocess.run(args, capture_output=True, text=True, timeout=timeout, check=False)
        return result.returncode == 0, result.stdout
    except (OSError, subprocess.TimeoutExpired):
        return False, ''

def healthy(url, origin=False):
    args = ['/usr/bin/curl', '--noproxy', '*', '--silent', '--show-error',
            '--fail', '--connect-timeout', '3', '--max-time', '8',
            '--header', 'Cache-Control: no-cache']
    if origin:
        args += ['--resolve', DOMAIN + ':443:127.0.0.1']
    ok, body = command(args + [url])
    return ok and 'Free Video Chat Live' in body and '<html' in body.lower()

def ping(address):
    return command(['/usr/bin/ping', '-n', '-c', '1', '-W', '2', address], timeout=5)[0]

def recent_driver_error():
    ok, output = command(['/usr/bin/journalctl', '-k', '-b', '--since', '15 minutes ago',
                          '--no-pager', '-o', 'cat', '--truncate-newline',
                          '-g', 'e1000.*ens32.*(Detected Tx Unit Hang|NETDEV WATCHDOG)', '-n', '1'])
    return ok and bool(re.search(r'e1000.*ens32.*(Detected Tx Unit Hang|NETDEV WATCHDOG)', output))

def load_state():
    if not STATE.exists():
        return {}
    # Fail closed if state is corrupted; never lose cooldown protection.
    return json.loads(STATE.read_text())

def save_state(state):
    STATE.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    temp = STATE.with_suffix('.tmp')
    fd = os.open(temp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w') as f:
        json.dump(state, f)
        f.flush()
        os.fsync(f.fileno())
    os.replace(temp, STATE)
    directory = os.open(STATE.parent, os.O_DIRECTORY)
    try: os.fsync(directory)
    finally: os.close(directory)

def cooldown_ok(state, key, now, interval):
    return key not in state or now - state[key] >= interval

def decide(state, *, now, boot_id, node_ok, origin_ok, internet_ok, driver_error,
           maintenance=False, media_locked=False):
    state = dict(state)
    if state.get('boot_id') != boot_id:
        state.update(boot_id=boot_id, node_fail=0, nginx_fail=0, network_fail=0)
    if maintenance:
        state.update(node_fail=0, nginx_fail=0, network_fail=0)
        return state, 'maintenance'
    state['node_fail'] = 0 if node_ok else state.get('node_fail', 0) + 1
    state['nginx_fail'] = 0 if origin_ok or not node_ok else state.get('nginx_fail', 0) + 1
    state['network_fail'] = 0 if media_locked or internet_ok or not (node_ok and origin_ok) else state.get('network_fail', 0) + 1
    if state['node_fail'] >= SERVICE_FAILURES and cooldown_ok(state, 'node_restart', now, SERVICE_COOLDOWN):
        state.update(node_restart=now, node_fail=0)
        return state, 'restart-node'
    if state['nginx_fail'] >= SERVICE_FAILURES and cooldown_ok(state, 'nginx_restart', now, SERVICE_COOLDOWN):
        state.update(nginx_restart=now, nginx_fail=0)
        return state, 'restart-nginx'
    if state['network_fail'] >= NETWORK_FAILURES and driver_error and cooldown_ok(state, 'reboot', now, REBOOT_COOLDOWN):
        state.update(reboot=now, network_fail=0)
        return state, 'reboot'
    return state, 'observe'

def main():
    now = int(time.time())
    boot_id = Path('/proc/sys/kernel/random/boot_id').read_text().strip()
    state = load_state()
    # The media lock serializes backups and cleanup only. A stale lock must
    # never disable local availability checks. Never reboot under that lock.
    maintenance = PAUSE.exists()
    if maintenance:
        updated, action = decide(state, now=now, boot_id=boot_id, node_ok=True, origin_ok=True,
                                 internet_ok=True, driver_error=False, maintenance=True)
        save_state(updated)
        print('action=maintenance', flush=True)
        return
    node_ok = healthy('http://127.0.0.1:3000/')
    origin_ok = healthy('https://' + DOMAIN + '/', origin=True)
    internet_ok = ping('1.1.1.1') or ping('8.8.8.8')
    if not internet_ok:
        internet_ok = healthy('https://' + DOMAIN + '/')
    driver_error = not internet_ok and recent_driver_error()
    updated, action = decide(state, now=now, boot_id=boot_id, node_ok=node_ok, origin_ok=origin_ok,
                             internet_ok=internet_ok, driver_error=driver_error, maintenance=PAUSE.exists(),
                             media_locked=MEDIA_LOCK.exists())
    # Persist cooldown before any recovery action, including reboot.
    save_state(updated)
    print(f'node={node_ok} origin={origin_ok} internet={internet_ok} driver_error={driver_error} action={action}', flush=True)
    if action == 'restart-node':
        if not healthy('http://127.0.0.1:3000/') and not PAUSE.exists():
            subprocess.run(['/usr/bin/systemctl', 'restart', 'free-video.service'], check=True, timeout=45)
    elif action == 'restart-nginx':
        if not healthy('https://' + DOMAIN + '/', origin=True) and not PAUSE.exists():
            subprocess.run(['/usr/sbin/nginx', '-t'], check=True, timeout=10)
            if not PAUSE.exists():
                subprocess.run(['/usr/bin/systemctl', 'restart', 'nginx.service'], check=True, timeout=45)
    elif action == 'reboot':
        # Never reboot on public HTTP failure alone; recheck every prerequisite.
        if (not PAUSE.exists() and not MEDIA_LOCK.exists()
                and healthy('http://127.0.0.1:3000/') and healthy('https://' + DOMAIN + '/', origin=True)
                and not ping('1.1.1.1') and not ping('8.8.8.8')
                and not healthy('https://' + DOMAIN + '/') and recent_driver_error()
                and not PAUSE.exists() and not MEDIA_LOCK.exists()):
            subprocess.run(['/usr/bin/systemctl', 'reboot'], check=True, timeout=20)

if __name__ == '__main__':
    main()
