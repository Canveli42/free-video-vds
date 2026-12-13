import test from 'node:test';
import assert from 'node:assert/strict';
import {messengerCountry,countryLookup} from './lib/messenger-country.mjs';
import {packCountries,downloadCountries} from './scripts/build-messenger-country.mjs';

test('country ranges include both endpoints, IPv4-mapped addresses and gaps',()=>{
  const find=countryLookup(packCountries('1.0.0.0,1.0.0.255,AU\r\n1.0.1.0,1.0.3.255,CN\r\n240.0.0.0,240.0.0.7,TR\r\n'));
  assert.equal(find('1.0.0.0'),'AU');
  assert.equal(find('::ffff:1.0.0.255'),'AU');
  assert.equal(find('1.0.1.0'),'CN');
  assert.equal(find('1.0.3.255'),'CN');
  assert.equal(find('240.0.0.7'),'TR');
  for(const ip of ['1.0.4.0','255.255.255.255','::1','::ffff:abcd','1.0.0.1, 1.0.0.3','TR','',{},null])assert.equal(find(ip),'ZZ');
});
test('invalid, overlapping, corrupt or unpinned dataset is rejected',async()=>{
  for(const text of ['','0.0.0.0,1.2.3.4,T3','1.1.1.2,1.1.1.1,TR','1.1.1.1,1.1.1.2,TR\n1.1.1.2,1.1.1.3,US'])
    assert.throws(()=>packCountries(text));
  const data=packCountries('1.1.1.1,1.1.1.1,AU');
  data[38]^=1;
  assert.throws(()=>countryLookup(data));
  await assert.rejects(downloadCountries(async()=>new Response('wrong version')),/Unexpected/);
  await assert.rejects(downloadCountries(async()=>new Response(Buffer.alloc(9420108))),/Oversized/);
});
test('country lookup also works without downloaded data',()=>{
  assert.equal(messengerCountry('2.26.15.0'),'TR');
  assert.equal(messengerCountry('127.0.0.1'),'ZZ');
  assert.equal(messengerCountry('::1'),'ZZ');
});
