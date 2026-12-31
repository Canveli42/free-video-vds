import unittest
from unittest.mock import patch
import watchdog
from watchdog import decide

class WatchdogTest(unittest.TestCase):
    def step(self, state, now=1000, **extra):
        options=dict(now=now, boot_id='a', node_ok=True, origin_ok=True, internet_ok=True, driver_error=False)
        options.update(extra)
        return decide(state, **options)

    def test_node_requires_three_failures_and_cooldown(self):
        s={}
        for i in range(2):
            s,a=self.step(s,now=1000+i*60,node_ok=False)
            self.assertEqual(a,'observe')
        s,a=self.step(s,now=1120,node_ok=False)
        self.assertEqual(a,'restart-node')
        for i in range(3):
            s,a=self.step(s,now=1180+i*60,node_ok=False)
        self.assertEqual(a,'observe')

    def test_only_nginx_failure(self):
        s={}
        for i in range(3):
            s,a=self.step(s,now=1000+i*60,origin_ok=False)
        self.assertEqual(a,'restart-nginx')

    def test_network_never_reboots_without_driver_evidence(self):
        s={}
        for i in range(10):
            s,a=self.step(s,now=1000+i*60,internet_ok=False)
            self.assertEqual(a,'observe')

    def test_media_lock_does_not_hide_local_failure_or_enable_reboot(self):
        state = {}
        for i in range(9):
            state, action = self.step(state, now=1000+i*60, media_locked=True,
                                      internet_ok=False, driver_error=True)
            self.assertEqual(action, 'observe')
            self.assertEqual(state['network_fail'], 0)
        for i in range(3):
            state, action = self.step(state, now=2000+i*60, media_locked=True, node_ok=False)
        self.assertEqual(action, 'restart-node')

    def test_paused_watchdog_does_not_probe_or_restart(self):
        with patch.object(watchdog, 'PAUSE') as pause, patch.object(watchdog, 'Path') as path, \
             patch.object(watchdog, 'healthy') as healthy, patch.object(watchdog, 'command') as command, \
             patch.object(watchdog, 'load_state', return_value={'node_fail': 2}), \
             patch.object(watchdog, 'save_state') as save, patch.object(watchdog.subprocess, 'run') as run:
            path.return_value.read_text.return_value = 'boot-id'
            pause.exists.return_value = True
            watchdog.main()
            self.assertEqual(save.call_args.args[0]['node_fail'], 0)
            healthy.assert_not_called()
            command.assert_not_called()
            run.assert_not_called()

    def test_watchdog_probes_site_even_with_a_stale_media_lock(self):
        with patch.object(watchdog, 'PAUSE') as pause, patch.object(watchdog, 'MEDIA_LOCK') as lock, \
             patch.object(watchdog, 'Path') as path, patch.object(watchdog, 'healthy', return_value=True) as healthy, \
             patch.object(watchdog, 'ping', return_value=True), patch.object(watchdog, 'load_state', return_value={}), \
             patch.object(watchdog, 'save_state'), patch.object(watchdog.subprocess, 'run') as run:
            path.return_value.read_text.return_value = 'boot-id'
            pause.exists.return_value = False
            lock.exists.return_value = True
            watchdog.main()
            self.assertEqual(healthy.call_count, 2)
            run.assert_not_called()

    def test_network_reboot_and_persistent_cooldown(self):
        s={}
        for i in range(5):
            s,a=self.step(s,now=1000+i*60,internet_ok=False,driver_error=True)
        self.assertEqual(a,'reboot')
        for i in range(6):
            s,a=self.step(s,now=1300+i*60,boot_id='b',internet_ok=False,driver_error=True)
            self.assertEqual(a,'observe')

    def test_healthy_and_maintenance_reset_streak(self):
        s={}
        for i in range(4):
            s,a=self.step(s,now=1000+i*60,internet_ok=False,driver_error=True)
        s,a=self.step(s,now=1240,maintenance=True,internet_ok=False,driver_error=True)
        self.assertEqual(a,'maintenance')
        s,a=self.step(s,now=1300,internet_ok=False,driver_error=True)
        self.assertEqual(a,'observe')
        self.assertEqual(s['network_fail'],1)
        s,a=self.step(s,now=1360)
        self.assertEqual(s['network_fail'],0)

if __name__ == '__main__':
    unittest.main()
