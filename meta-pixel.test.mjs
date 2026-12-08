import test from 'node:test';
import assert from 'node:assert/strict';
import { eligibleAdLanding, readMarketingChoice, saveMarketingChoice, syncMetaPixel, PREFERENCE_KEY } from './lib/meta-pixel.mjs';

const tr = 'utm_source=facebook&utm_medium=paid_social&utm_campaign=tr_traffic&utm_content=tr_image';
const pk = 'utm_source=facebook&utm_medium=paid_social&utm_campaign=pk_traffic&utm_content=pk_image';
const root = 'https://freevideochatlive.com';
function fakeWindow(href = root + '/?utm_source=facebook') {
  const scripts = [], cookies = [], storage = new Map();
  const win = {
    location: { href },
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value)
    },
    document: {
      referrer: '',
      createElement: () => ({ removed: false, remove() { this.removed = true; } }),
      head: { appendChild: script => scripts.push(script) },
      set cookie(value) { cookies.push(value); }
    }
  };
  return { win, scripts, cookies, storage };
}

test('Facebook-tagged public home routes are eligible without a specific campaign', () => {
  assert(eligibleAdLanding(root + '/?utm_source=facebook', 'https://l.facebook.com/'));
  assert(eligibleAdLanding(root + '/en/?safe=1&utm_source=facebook'));
  assert(eligibleAdLanding(root + '/en/?utm_source=facebook&utm_campaign=new_campaign'));
  assert(eligibleAdLanding(root + '/?' + pk + '&fbclid=test_123-ABC'));
  for (const path of ['/casper','/p/profile/','/tr/','/tr/bolge/karachi/','/blog/','/mira/']) {
    assert.equal(eligibleAdLanding(root + path + '?' + tr), false);
  }
  for (const suffix of ['&phone=123','&utm_content=tr_image','#contact','&fbclid=with%20spaces']) {
    assert.equal(eligibleAdLanding(root + '/?' + tr + suffix), false);
  }
  assert.equal(eligibleAdLanding('https://example.com/?' + tr), false);
  assert.equal(eligibleAdLanding(root + '/?utm_source=google'), false);
  assert.equal(eligibleAdLanding(root + '/?utm_campaign=facebook'), false);
  assert.equal(eligibleAdLanding(root + '/?fbclid=abc'), false);
  assert.equal(eligibleAdLanding(root + '/?' + tr,'https://www.facebook.com/private?x=1'), false);
});

test('consent is explicit, versioned and expires', () => {
  const { win, storage } = fakeWindow();
  assert.equal(readMarketingChoice(win,100), null);
  saveMarketingChoice(win,'allow',100);
  assert.equal(readMarketingChoice(win,101),'allow');
  assert.equal(readMarketingChoice(win,99),null);
  assert.equal(readMarketingChoice(win,100 + 180 * 86400000),null);
  saveMarketingChoice(win,'deny',101);
  assert.equal(readMarketingChoice(win,102),'deny');
  storage.set(PREFERENCE_KEY,'broken');
  assert.equal(readMarketingChoice(win,102),null);
});

test('decline and non-landing pages never load Meta or send an event', () => {
  const { win, scripts } = fakeWindow();
  syncMetaPixel(win, false);
  assert.equal(scripts.length, 0);
  assert.equal(win.fbq, undefined);
  const unrelated = fakeWindow(root + '/p/contact/?' + tr);
  syncMetaPixel(unrelated.win, true);
  assert.equal(unrelated.scripts.length, 0);
});

test('permission loads once, sends PageView only, and revocation clears Meta cookies', () => {
  const { win, scripts, cookies } = fakeWindow();
  syncMetaPixel(win, true);
  syncMetaPixel(win, true);
  assert.equal(scripts.length,1);
  assert.equal(scripts[0].src,'https://connect.facebook.net/en_US/fbevents.js');
  assert.equal(win.fbq.disablePushState,true);
  assert.deepEqual(win.fbq.queue,[]);
  scripts[0].onload();
  assert.deepEqual(win.fbq.queue,[
    ['consent','grant'],
    ['set','autoConfig',false,'2699845440443567'],
    ['init','2699845440443567'],
    ['trackSingle','2699845440443567','PageView']
  ]);
  syncMetaPixel(win,false);
  assert.deepEqual(win.fbq.queue.at(-1),['consent','revoke']);
  assert.equal(cookies.length,4);
  assert(cookies.every(cookie => /^_fb[cp]=; Max-Age=0;/.test(cookie)));
  syncMetaPixel(win,true);
  assert.equal(win.fbq.queue.filter(args => args[0] === 'trackSingle').length,1);
});

test('withdrawal while script is loading cancels initialization', () => {
  const { win, scripts } = fakeWindow();
  syncMetaPixel(win,true);
  const stub = win.fbq;
  syncMetaPixel(win,false);
  scripts[0].onload();
  assert(scripts[0].removed);
  assert.equal(win.fbq,undefined);
  assert.deepEqual(stub.queue,[]);
});

test('the inline and hydrated bundles share one installation and can revoke it', async () => {
  const { syncMetaPixel: syncHead } = await import('./lib/meta-pixel.mjs?head');
  const { win, scripts } = fakeWindow();
  syncHead(win, true);
  scripts[0].onload();
  syncMetaPixel(win, true);
  assert.equal(scripts.length, 1);
  assert.equal(win.fbq.queue.filter(args => args[0] === 'trackSingle').length, 1);
  syncMetaPixel(win, false);
  assert.deepEqual(win.fbq.queue.at(-1), ['consent', 'revoke']);
});
