import test from 'node:test';
import assert from 'node:assert/strict';
import { render } from './dist/render.mjs';
import { supportCopy } from './lib/support-copy.mjs';
import { watchGallery } from './lib/gallery-refresh.mjs';
import {
  visitorPreference, contactQuery, listenForPreference, setVisitMeasurement,
  VISITOR, LAST_SUCCESS, ENTRY
} from './lib/visitor-preference.mjs';

const card = {
  _id: 'p1', title: 'Alias', photo: '/images/pool/t/p-01.jpg', visible: true,
  hasContact: true, contactKind: 'whatsapp', reportToken: 'version+1'
};
const second = { ...card, _id: 'p2', photo: '/images/user.jpg', contactKind: 'web', manual: true };
const initial = { settings: {}, profiles: [card, second] };

test('original compact cards, no added captions and only internal contact routes', () => {
  const profiles = [card, second, {...card,_id:'hidden',title:'Hidden profile',visible:false}]
    .map(p => ({ ...p, link: 'https://private.example/contact' }));
  const copy = { ui: {}, facts: [], local: [], steps: [], tips: [], mistakesList: [], faq: [] };
  for (const lang of ['tr','en','ur']) {
    const label = supportCopy[lang];
    for (const page of ['home','blog','country','region','intent','profile']) {
      const html = render({ page, lang, language:lang, profiles, profile:profiles[0],
        city:{slug:'karachi'}, cities:[], country:{}, siblings:[], intent:'free', copy,
        initial:{...initial, profiles} });
      assert.doesNotMatch(html, /chat-pool-note|chat-profile-alias|chat-pool-label|chat-indicator-note|private\.example|https:\/\/wa\.me/);
      assert.ok(html.includes('href="/api/profile-contact/p1"'));
      assert.ok(!html.includes('Hidden profile'));
      assert.ok(html.includes('profile=p1&amp;reportToken=version%2B1#contact'));
      assert.ok(!html.includes(label.poolPhoto) && !html.includes(label.alias));
      if (page !== 'profile') {
        assert.ok(html.includes('href="/api/profile-contact/p2"'));
      }
      if (page === 'home') {
        assert.ok(html.includes(label.manyProfiles));
        assert.equal(html.match(/class="chat-card-stats"/g)?.length,2);
        assert.match(html,/class="chat-card-stats"[^>]*aria-label="[^"]+" title="[^"]+"/);
      }
    }
    const help = render({page:'support', language:lang, reportedProfile:{id:'p1',name:'Alias',reportToken:'version+1'}});
    assert.ok(help.includes('name="reportToken" value="version+1"'));
    assert.ok(help.includes(label.measureVisits));
  }
});

test('no public destination when disabled or when home restricts automated web links', () => {
  const profiles = [{ ...card, hasContact:false },{ ...second, manual:false }];
  const html = render({page:'home',language:'en',initial:{settings:{}, profiles}});
  assert.doesNotMatch(html, /href="\/api\/profile-contact|chat-tap-hint/);
});

function storage() {
  const values = new Map();
  return { getItem:key=>values.get(key) ?? null, setItem:(key,value)=>values.set(key,value), removeItem:key=>values.delete(key) };
}

test('opt-out removes local identifiers, disables attribution, handles storage sync and privacy signals', () => {
  const win = Object.assign(new EventTarget(), {localStorage:storage(), sessionStorage:storage(), navigator:{}, crypto});
  const entry = crypto.randomUUID();
  win.localStorage.setItem(VISITOR, crypto.randomUUID());
  win.localStorage.setItem(LAST_SUCCESS, '100');
  win.sessionStorage.setItem(ENTRY,entry);
  const changes = [];
  const stop = listenForPreference(win, () => changes.push(visitorPreference(win)));
  assert.ok(contactQuery(win,entry).includes('entry='+entry));
  setVisitMeasurement(win,false);
  assert.equal(contactQuery(win,entry),'?optout=1');
  assert.equal(win.localStorage.getItem(VISITOR),null);
  assert.equal(win.localStorage.getItem(LAST_SUCCESS),null);
  assert.equal(win.sessionStorage.getItem(ENTRY),null);
  win.sessionStorage.setItem(ENTRY,entry);
  win.dispatchEvent(Object.assign(new Event('storage'), {key:null}));
  assert.equal(win.sessionStorage.getItem(ENTRY),null);
  setVisitMeasurement(win,true);
  stop();
  assert.deepEqual(changes,['off','off','on']);
  for (const navigator of [{doNotTrack:'1'}, {globalPrivacyControl:true}]) {
    win.navigator = navigator;
    assert.equal(visitorPreference(win),'blocked');
    assert.equal(contactQuery(win,entry),'?optout=1');
  }
  assert.equal(visitorPreference({}),'blocked');
});

test('timeout releases a stalled gallery request, stale replies are ignored and hidden pages stop polling', async () => {
  const document = Object.assign(new EventTarget(), { visibilityState:'visible' });
  const requests = [], timers = new Map(), results = [];
  let seq = 0;
  const win = Object.assign(new EventTarget(), {
    document, Date:{now:()=>290000},
    setTimeout(fn, delay) { timers.set(++seq,{fn,delay}); return seq; },
    clearTimeout(id) { timers.delete(id); },
    fetch(path,{signal}) { return new Promise(resolve => requests.push({path,signal,resolve})); }
  });
  const fire = delay => {
    const [id,timer] = [...timers].find(([,task])=>task.delay===delay);
    timers.delete(id);
    timer.fn();
  };
  const stop = watchGallery(win, {home:true,initial:true,renderedAt:290000,
    onData:next=>results.push(next), onError:()=>results.push('error')});
  assert.equal(requests.length,0);
  fire(10000);
  assert.equal(requests[0].path,'/api/gallery?view=home');
  fire(15000);
  assert.equal(requests[0].signal.aborted,true);
  fire(10000);
  requests[1].resolve({ok:true,json:()=>initial});
  requests[0].resolve({ok:true,json:()=>({settings:{},profiles:[]})});
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(results,['error',initial]);
  fire(10000);
  document.visibilityState='hidden';
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(requests[2].signal.aborted,true);
  assert.equal(timers.size,0);
  document.visibilityState='visible';
  document.dispatchEvent(new Event('visibilitychange'));
  stop();
  assert.equal(requests[3].signal.aborted,true);
  assert.equal(timers.size,0);
});
