import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import sharp from 'sharp';
import {spawn} from 'node:child_process';
import {blogPosts} from '../dist/render.mjs';
const slugs=JSON.parse(readFileSync('docs/blog-guides-provenance.json','utf8')).articles.map(p=>p.slug);
assert.equal(slugs.length,20);
assert.equal(blogPosts.length,60);
assert.equal(new Set(blogPosts.map(p=>p.slug)).size,60);
for(const lang of ['tr','en','ur','bn'])assert.equal(blogPosts.filter(p=>slugs.includes(p.slug)&&p.language===lang).length,5);
for(const p of blogPosts){
  for(const related of p.relatedSlugs||[])assert(blogPosts.find(q=>q.slug===related),`Missing related ${related}`);
}
for(const p of blogPosts.filter(p=>slugs.includes(p.slug))){
  assert(p.sections.length>=6); assert(p.sections.map(s=>s.body).join(' ').split(/\s+/).length>=550);
  assert(p.imageAlt&&p.sources.length); assert(p.sections.some(s=>s.illustration)); assert(p.publishedAt==='2026-11-07');
  for(const width of [480,800,1200]){
    const file='public'+p.image.replace('-1200.webp','-'+width+'.webp');
    const meta=await sharp(file).metadata();assert.equal(meta.width,width);assert.equal(meta.height,Math.round(width*9/16));assert(readFileSync(file).length<180000);
  }
}
const base=process.env.CHECK_BASE||'http://127.0.0.1:3187';
const child=process.env.CHECK_BASE?null:spawn(process.execPath,['server.mjs'],{env:{...process.env,DATA_DIR:'/tmp/free-video-editorial-test',PUBLIC_ORIGIN:'https://freevideochatlive.com',PORT:'3187'},stdio:['ignore','pipe','pipe']});
if(child){process.on('exit',()=>child.kill());await new Promise((resolve,reject)=>{child.stdout.once('data',resolve);child.once('error',reject);child.once('exit',code=>reject(Error('Server exited '+code)));});}
const canonicalBase='https://freevideochatlive.com';
const titles=new Set();
for(const p of blogPosts){
  const path='/blog/'+p.slug+'/';const r=await fetch(base+path);assert.equal(r.status,200,path);const html=await r.text();
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,path); assert(html.includes('class="gallery"'),path); assert(html.indexOf('class="gallery"') < html.indexOf('id="blog-heading"'),path);
  assert(html.includes('rel="canonical" href="'+canonicalBase+path+'"'),path);
  assert(!html.includes('content="noindex'),path);
  const title=html.match(/<title>(.*?)<\/title>/)?.[1];assert(title&&!titles.has(title),path);titles.add(title);
  for(const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g))JSON.parse(m[1]);
  if(slugs.includes(p.slug)){
    assert(html.includes('datePublished'));assert(/datetime="2026-11-07"/i.test(html));
    assert(html.includes('lang="'+p.language+'"'));
    assert(html.includes(p.image)); const figure=p.sections.find(s=>s.illustration).illustration; assert(html.includes(figure.src)); assert.equal((await fetch(base+figure.src)).status,200);
    for(const w of [480,800,1200]){const ir=await fetch(base+p.image.replace('-1200.webp','-'+w+'.webp'));assert.equal(ir.status,200);assert(ir.headers.get('content-type')?.includes('image/webp'));}
  }
}
const xml=await(await fetch(base+'/sitemap.xml')).text();assert.equal((xml.match(/<loc>/g)||[]).length,65);
for(const s of slugs)assert(xml.includes('/blog/'+s+'/'));
for(const path of ['/','/blog/','/blog/en/','/blog/tr/','/blog/bn/'])assert.equal((await fetch(base+path)).status,200);
console.log('PASS: 60 articles; 20 new (5 per language); 60 responsive covers + 20 inline diagrams; 65 sitemap URLs; metadata/schema/languages/internal links.');
child?.kill();
