// Meta is intentionally limited to the two paid Facebook home-page links.
const PIXEL_ID = '2699845440443567';
const SCRIPT_URL = 'https://connect.facebook.net/en_US/fbevents.js';
export const PREFERENCE_KEY = 'fv_meta_marketing_consent_v1';
const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
const LANDINGS = new Set(['/', '/tr/', '/en/', '/ur/']);
const AD_CONTENT = new Map([['tr_traffic', 'tr_image'], ['pk_traffic', 'pk_image']]);
const AD_PARAMS = new Set(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'fbclid']);
const installed = new WeakMap();

export function eligibleAdLanding(href, referrer = '') {
  try {
    const url = new URL(href);
    if (url.protocol !== 'https:' || url.port || url.hash || url.username || url.password ||
        !['freevideochatlive.com', 'www.freevideochatlive.com'].includes(url.hostname) ||
        !LANDINGS.has(url.pathname)) return false;
    const params = url.searchParams;
    const seen = new Set();
    for (const [key, value] of params) {
      if (!AD_PARAMS.has(key) || seen.has(key)) return false;
      if (key === 'fbclid' && !/^[A-Za-z0-9_-]{1,1024}$/.test(value)) return false;
      seen.add(key);
    }
    const expectedContent = AD_CONTENT.get(params.get('utm_campaign'));
    if (!expectedContent || params.get('utm_source') !== 'facebook' ||
        params.get('utm_medium') !== 'paid_social' || params.get('utm_content') !== expectedContent) return false;
    // A referrer is optional. Do not let arbitrary referring paths or queries become event metadata.
    if (referrer) {
      const ref = new URL(referrer);
      if (ref.protocol !== 'https:' || ref.port || ref.username || ref.password ||
          ref.pathname !== '/' || ref.search || ref.hash ||
          !(ref.hostname === 'facebook.com' || ref.hostname.endsWith('.facebook.com'))) return false;
    }
    return true;
  } catch { return false; }
}

export function readMarketingChoice(win, now = Date.now()) {
  try {
    const entry = JSON.parse(win.localStorage.getItem(PREFERENCE_KEY) || 'null');
    if (!entry || !['allow', 'deny'].includes(entry.choice) || !Number.isSafeInteger(entry.at) ||
        entry.at > now || now - entry.at >= MAX_AGE) return null;
    return entry.choice;
  } catch { return null; }
}

export function saveMarketingChoice(win, choice, now = Date.now()) {
  if (!['allow', 'deny'].includes(choice)) return;
  try { win.localStorage.setItem(PREFERENCE_KEY, JSON.stringify({ choice, at: now })); }
  catch { /* A blocked preference store does not grant consent on later visits. */ }
}

export function clearMarketingCookies(win) {
  const attrs = 'Max-Age=0; Path=/; SameSite=Lax; Secure';
  for (const name of ['_fbp', '_fbc']) {
    win.document.cookie = name + '=; ' + attrs;
    win.document.cookie = name + '=; ' + attrs + '; Domain=freevideochatlive.com';
  }
}

export function syncMetaPixel(win, allowed) {
  const eligible = eligibleAdLanding(win.location.href, win.document.referrer);
  let state = installed.get(win);
  if (!allowed || !eligible) {
    if (!state?.active) return;
    state.active = false;
    if (state.ready) state.fbq('consent', 'revoke');
    else {
      state.script.remove();
      installed.delete(win);
      if (win.fbq === state.fbq) delete win.fbq;
      if (win._fbq === state.fbq) delete win._fbq;
    }
    clearMarketingCookies(win);
    return;
  }

  if (state) {
    if (!state.active) {
      state.active = true;
      if (state.ready) state.fbq('consent', 'grant');
    }
    return; // At most one PageView per document, even if preferences are reopened.
  }
  if (win.fbq || win._fbq) return; // Do not take ownership of another tag.

  function fbq(...args) {
    if (fbq.callMethod) fbq.callMethod.apply(fbq, args);
    else fbq.queue.push(args);
  }
  Object.assign(fbq, { queue: [], push: fbq, loaded: true, version: '2.0', disablePushState: true });
  win.fbq = win._fbq = fbq;

  const script = win.document.createElement('script');
  state = { active: true, ready: false, fbq, script };
  installed.set(win, state);
  script.async = true;
  script.referrerPolicy = 'origin';
  script.src = SCRIPT_URL;
  script.onload = () => {
    const current = installed.get(win);
    if (current !== state || !current?.active ||
        !eligibleAdLanding(win.location.href, win.document.referrer)) return;
    current.ready = true;
    fbq('consent', 'grant');
    fbq('set', 'autoConfig', false, PIXEL_ID);
    fbq('init', PIXEL_ID);
    fbq('trackSingle', PIXEL_ID, 'PageView');
  };
  script.onerror = () => {
    if (installed.get(win) !== state) return;
    installed.delete(win);
    script.remove();
    if (win.fbq === fbq) delete win.fbq;
    if (win._fbq === fbq) delete win._fbq;
  };
  win.document.head.appendChild(script);
}
