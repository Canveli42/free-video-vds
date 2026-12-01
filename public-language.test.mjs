import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detectPublicLanguage,homeCanonical,blogPagePath} from './lib/public-language.mjs';
test('language negotiation honors the browser priority and explicit preference',()=>{
 assert.equal(detectPublicLanguage('tr-TR,tr;q=0.9,en;q=0.8'),'tr');
 assert.equal(detectPublicLanguage('en;q=0.2,ur-PK;q=0.9'),'ur');
 assert.equal(detectPublicLanguage('tr;q=0,en;q=1'),'en');
 assert.equal(detectPublicLanguage('de-DE,fr;q=0.5'),'en');
 assert.equal(detectPublicLanguage('en-US','fv_language=tr'),'tr');
 assert.equal(detectPublicLanguage('ur-PK','fv_language=bn'),'ur');
 assert.equal(detectPublicLanguage(),'ur');
 assert.equal(homeCanonical('ur'),'/');
 assert.equal(blogPagePath('tr',1),'/blog/tr/');
 assert.equal(blogPagePath('en',2),'/blog/en/page/2/');
});
