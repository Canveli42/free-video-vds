const PREFERENCE = 'fv_visitor_optout_v1';
const CHANGE = 'fv-visitor-preference';
const locked = new WeakSet();
export const VISITOR = 'cas_visitor_id_v1';
export const LAST_SUCCESS = 'cas_visitor_seen_v3';
export const ENTRY = 'cas_entry_v1';

export function visitorPreference(win) {
  if (win.navigator?.globalPrivacyControl === true || win.navigator?.doNotTrack === '1' ||
      win.doNotTrack === '1' || locked.has(win)) return 'blocked';
  try { return win.localStorage.getItem(PREFERENCE) === '1' ? 'off' : 'on'; }
  catch { return 'blocked'; }
}

export function clearVisitorData(win) {
  try {
    win.localStorage.removeItem(VISITOR);
    win.localStorage.removeItem(LAST_SUCCESS);
  } catch {}
  try { win.sessionStorage.removeItem(ENTRY); } catch {}
}

export function setVisitMeasurement(win, enabled) {
  if (!enabled) clearVisitorData(win);
  try {
    if (enabled) win.localStorage.removeItem(PREFERENCE);
    else win.localStorage.setItem(PREFERENCE, '1');
  } catch { locked.add(win); }
  win.dispatchEvent(new Event(CHANGE));
}

// Recheck on bfcache restoration as well as live same-tab and cross-tab edits.
export function listenForPreference(win, callback) {
  function sync(event) {
    if (event.type === 'storage' && event.key !== null && event.key !== PREFERENCE) return;
    if (visitorPreference(win) !== 'on') clearVisitorData(win);
    callback();
  }
  const events = ['storage', 'pageshow', CHANGE];
  for (const event of events) win.addEventListener(event, sync);
  return () => { for (const event of events) win.removeEventListener(event, sync); };
}

export function contactQuery(win, entry) {
  if (visitorPreference(win) !== 'on') return '?optout=1';
  if (!win.crypto?.randomUUID) return '';
  const params = new URLSearchParams({ open: win.crypto.randomUUID() });
  if (/^[a-f0-9-]{36}$/i.test(entry)) params.set('entry', entry);
  return '?' + params;
}
