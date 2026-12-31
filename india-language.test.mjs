import test from 'node:test';
import assert from 'node:assert/strict';
import {indiaHome,regionalCopy} from './lib/india-locale.mjs';
import {supportCopy} from './lib/support-copy.mjs';
import {render} from './dist/render.mjs';

test('India language selection is automatic and respects regional preferences and existing public routes',()=>{
  assert.equal(indiaHome('IN','en-IN,en;q=0.8').lang,'hi');
  assert.equal(indiaHome('IN','en-IN,ta-IN;q=0.6,te;q=0.9').lang,'te');
  assert.equal(indiaHome('IN','hi;q=0,en-IN').lang,'en');
  assert.equal(indiaHome('IN','ur-IN').lang,'ur');
  assert.equal(indiaHome('IN','ta-IN,hi;q=0.6').lang,'ta');
  assert.equal(indiaHome('IN','pa-Arab-PK,gu-IN;q=0.8').lang,'gu');
  assert.equal(indiaHome('IN','en,ta;q=0').lang,'hi');
  assert.equal(indiaHome('ZZ','mr-IN').lang,'mr');
  assert.equal(indiaHome('ZZ','en-US'),undefined);
  assert.equal(indiaHome('TR','hi-IN'),undefined);
  assert.equal(indiaHome('PK','ur-PK'),undefined);
  assert.equal(regionalCopy('__proto__'),undefined);
});
test('all India locales render the home and help forms with complete labels',()=>{
  const languages=['hi','bn','te','mr','ta','ur','gu','kn','ml','pa','or','as','en'];
  assert.equal(languages.length,13);
  for(const language of languages){
    const india=indiaHome('IN',language==='en'?'hi;q=0,en':language+'-IN');
    assert.equal(india.lang,language);
    const copy=india.support;
    assert.deepEqual(Object.keys(copy).sort(),Object.keys(supportCopy.en).sort());
    assert.deepEqual(Object.keys(copy.reasons).sort(),Object.keys(supportCopy.en.reasons).sort());
    if(language!=='ur' && language!=='en')assert.equal(Object.keys(india.consent).length,12);
    const initial={settings:{},profiles:[{_id:'demo',title:'A',visible:true,photo:'/images/pool/t/p-01.jpg',hasContact:true,contactKind:'whatsapp'}]};
    const home=render({page:'home',initial,language,india});
    assert.ok(home.includes(india.ui.heading) && home.includes(copy.telegramFollow),language);
    assert.ok(home.includes('/api/profile-contact/demo') && home.includes('/'+language+'/help/#contact'));
    assert.ok(!home.includes('<select')&&!home.includes('data-demo-count'));
    for (const text of [copy.total, copy.oneProfile]) assert.ok(home.includes(text),language);
    assert.doesNotMatch(home,/chat-pool-note|chat-pool-label|chat-profile-alias|chat-card-stats/);
    const help=render({page:'support',language,india:regionalCopy(language)});
    assert.ok(help.includes(copy.help) && help.includes(copy.send),language);
    assert.ok(help.includes(copy.measureVisits) && help.includes(copy.privacyPolicy),language);
  }
});
