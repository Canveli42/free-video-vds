import { useEffect, useSyncExternalStore } from 'react';
import {
  clearVisitorData, listenForPreference, visitorPreference,
  VISITOR as STORAGE_KEY, LAST_SUCCESS as LAST_SUCCESS_KEY, ENTRY
} from '../lib/visitor-preference.mjs';

const subscribe = (callback: () => void) => listenForPreference(window, callback);
const getPreference = () => visitorPreference(window);
export function useVisitorPreference() {
  return useSyncExternalStore(subscribe, getPreference, () => null);
}
export function useContactOptOut() {
  const preference = useVisitorPreference();
  return preference === 'off' || preference === 'blocked';
}

function randomId() { if (typeof crypto.randomUUID === 'function') return crypto.randomUUID(); const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128; const h = Array.from(b, x => x.toString(16).padStart(2, '0')).join(''); return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`; }

const INTERVAL = 180_000;
function visitorId() {
  try {
    let id = localStorage.getItem(STORAGE_KEY);
    if (!id || !/^[a-f0-9-]{36}$/i.test(id)) {
      id = randomId();
      localStorage.setItem(STORAGE_KEY, id);
    }
    return id;
  } catch { return null; }
}
let currentEntry = '';
export function activeEntry(){ return currentEntry; }
export default function VisitorTracker() {
  const preference = useVisitorPreference();
  useEffect(() => {
    if (preference === null) return;
    if (preference !== 'on' || visitorPreference(window) !== 'on') {
      currentEntry = '';
      clearVisitorData(window);
      return;
    }
    const id = visitorId();
    if (!id) return;
    const params = new URLSearchParams(window.location.search);
    let referrer = ''; try { referrer = new URL(document.referrer).origin; } catch {}
    const acquisition = { referrer, source: (params.get('utm_source') || '').slice(0,256), medium: (params.get('utm_medium') || '').slice(0,256), googleAd: params.has('gclid') || params.has('gbraid') || params.has('wbraid') };
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const isEntry = (!navigation || navigation.type === 'navigate') && referrer !== window.location.origin;
    let pendingEntry = isEntry || params.has('utm_source') && navigation?.type === 'navigate' ? randomId() : undefined;
    // Use a per-entry token, never the persistent visitor ID, on contact links.
    currentEntry = pendingEntry || '';
    try {
      if (pendingEntry) sessionStorage.setItem(ENTRY, pendingEntry);
      else currentEntry = sessionStorage.getItem(ENTRY) || '';
    } catch { /* Storage may be disabled. */ }
    let busy = false, stopped = false, timer = 0, failures = 0, lastSuccess = 0;
    let pending: AbortController | undefined;
    const schedule = (delay: number) => {
      window.clearTimeout(timer);
      if (!stopped) timer = window.setTimeout(heartbeat, delay);
    };
    const heartbeat = async () => {
      if (busy || stopped || visitorPreference(window) !== 'on') return;
      if (document.visibilityState !== 'visible') { schedule(INTERVAL); return; }
      // Share successful heartbeats across tabs; failed writes never mark a visit as saved.
      try { lastSuccess = Math.max(lastSuccess, Number(localStorage.getItem(LAST_SUCCESS_KEY)) || 0); } catch {}
      const elapsed = Date.now() - lastSuccess;
      if (!pendingEntry && elapsed >= 0 && elapsed < INTERVAL) { schedule(INTERVAL - elapsed + 500); return; }
      busy = true;
      const controller = new AbortController();
      pending = controller;
      const timeout = window.setTimeout(() => controller.abort(), 15_000);
      try {
        const response = await fetch('/api/visitor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId: id, acquisition, entryId: pendingEntry }),
          keepalive: Boolean(pendingEntry),
          signal: controller.signal
        });
        if (!response.ok) throw new Error('Visit not saved');
        const result = await response.json();
        if (stopped || visitorPreference(window) !== 'on') return;
        if (result.ok !== true) throw new Error('Visit not saved');
        pendingEntry = undefined;
        failures = 0;
        lastSuccess = Date.now();
        try { localStorage.setItem(LAST_SUCCESS_KEY, String(lastSuccess)); } catch {}
        schedule(INTERVAL + Math.random() * 5_000);
      } catch {
        failures++;
        schedule(Math.min(180_000, 30_000 * 2 ** Math.min(failures - 1, 3)) + Math.random() * 10_000);
      } finally { window.clearTimeout(timeout); busy = false; pending = undefined; }
    };
    const onVisible = () => { if (document.visibilityState === 'visible') void heartbeat(); };
    void heartbeat();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      stopped = true;
      currentEntry = '';
      pending?.abort();
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [preference]);
  return null;
}
