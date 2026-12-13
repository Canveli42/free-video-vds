import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isTurkishNetwork,languageCountry,connectionSummary} from './lib/turkey-networks.mjs';
import {prefersTurkish} from './lib/public-language.mjs';
import ranges from './lib/tr-ipv4.json' with {type:'json'};

test('Turkish IPv4 ranges stay sorted, non-overlapping and inclusive',()=>{
  assert.ok(ranges.length>1000);
  const address=n=>[24,16,8,0].map(shift=>(n>>>shift)&255).join('.');
  let prev=-1;
  for(const [first,last] of ranges){
    assert.ok(Number.isInteger(first)&&Number.isInteger(last)&&first>prev&&first<=last&&last<=0xffffffff);
    assert.ok(isTurkishNetwork(address(first)));
    assert.ok(isTurkishNetwork(address(last)));
    prev=last;
  }
  for(const ip of [undefined,'','0.0.0.0','::1','192.168.0.1','127.0.0.1','1.1.1.1','8.8.8.8','203.0.113.7','85.96.0.2, 1.2.3.4','85.96.400.0']){
    assert.equal(isTurkishNetwork(ip),false);
  }
  assert.ok(isTurkishNetwork('::ffff:85.96.0.1'));
});

test('direct visits retain the country OR browser rule, without returning a visitor IP',()=>{
  const req=(ip,headers={})=>({ip,get:name=>headers[name]});
  const locale=(ip,lang,headers)=>prefersTurkish(lang,languageCountry(req(ip,headers)));
  assert.equal(locale('85.96.0.1','en-US'),true);
  assert.equal(locale('8.8.8.8','tr-TR'),true);
  assert.equal(locale('8.8.8.8','en-US'),false);
  assert.equal(locale('8.8.8.8','en-US',{'CF-IPCountry':'TR'}),true);
  assert.equal(locale('85.96.0.1','en-US',{'CF-IPCountry':'DE'}),false);
  assert.equal(locale('85.96.0.1','en-US',{'CF-IPCountry':'XX'}),true);
  assert.deepEqual(connectionSummary(req('85.96.0.1')),{cloudflare:false,turkey:true,localTurkey:true});
});
