import {test} from 'node:test';
import assert from 'node:assert/strict';
import {preparePhoto,uploadPhoto} from './lib/photo-upload.mjs';
test('small images skip canvas; large images resize without losing aspect ratio; progress and errors are reported',async t=>{
 let closed=0,canvasCalls=0,size={width:800,height:1200};
 const previous={bitmap:globalThis.createImageBitmap,document:globalThis.document,xhr:globalThis.XMLHttpRequest};
 const canvas={width:0,height:0,getContext(){return {drawImage(){}}},toBlob(cb){cb(new Blob(['compressed'],{type:'image/webp'}))}};
 globalThis.createImageBitmap=async()=>({...size,close(){closed++}});
 globalThis.document={createElement(){canvasCalls++;return canvas}};
 try{
  const small=new File(['small'],'small.jpg',{type:'image/jpeg'});
  assert.equal((await preparePhoto(small)).file,small);assert.equal(canvasCalls,0);assert.equal(closed,1);
  size={width:3000,height:4000};const large=await preparePhoto(small);assert.equal(canvas.width,1200);assert.equal(canvas.height,1600);assert.equal(large.ratio,4/3);assert.equal(large.file.type,'image/webp');
  size={width:800,height:1200};let mode='ok';
  globalThis.XMLHttpRequest=class{
   upload={};status=200;responseText='{"url":"/uploads/test.webp"}';
   open(method,path){assert.equal(method,'POST');assert.equal(path,'/api/casper/upload')}
   send(body){assert(body.get('photo'));if(mode==='timeout'){this.ontimeout();return}this.upload.onprogress({lengthComputable:true,loaded:5,total:10});this.upload.onload();if(mode==='bad')this.responseText='bad json';this.onload()}
  };
  const statuses=[];assert.equal((await uploadPhoto(small,s=>statuses.push(s))).url,'/uploads/test.webp');
  assert(statuses.includes('Fotoğraf hazırlanıyor…'));assert(statuses.includes('Fotoğraf yükleniyor: %50'));assert(statuses.includes('Fotoğraf sunucuda işleniyor…'));
  mode='timeout';await assert.rejects(uploadPhoto(small,()=>{}),/zaman aşımına/);
  mode='bad';await assert.rejects(uploadPhoto(small,()=>{}),/geçerli yanıt/);
 }finally{
  for(const [key,value] of [['createImageBitmap',previous.bitmap],['document',previous.document],['XMLHttpRequest',previous.xhr]]){if(value===undefined)delete globalThis[key];else globalThis[key]=value}
 }
});
