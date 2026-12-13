import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {blogPosts,preparePage,render} from './dist/render.mjs';

const initial={settings:{},profiles:[]};
test('each localized homepage has one Telegram link in the header',()=>{
 const labels={tr:'Telegram’da takip et',en:'Follow on Telegram',ur:'ٹیلیگرام پر فالو کریں'};
 for(const [language,label] of Object.entries(labels)){
   const html=render(preparePage({page:'home',initial,language}));
   const url='https://t.me/freehotvideochat';
   assert.equal(html.split(url).length-1,1);
   const header=html.match(/<header\b[^>]*>[\s\S]*?<\/header>/)?.[0]??'';
   const link=header.match(/<a\b[^>]*class="telegram-follow"[^>]*>[\s\S]*?<\/a>/)?.[0]??'';
   assert.ok(link.includes('href="'+url+'"'));
   assert.match(link,/target="_blank"/);
   assert.match(link,/rel="noopener noreferrer"/);
   assert.ok(link.includes(label));
 }
});
test('public and management bundles do not include the article archive',()=>{
 const js=name=>readFileSync('dist/'+name+'.js','utf8');
 const home=js('client'),blog=js('blog-client'),admin=js('admin-client');
 for(const code of [home,blog,admin]){
   assert.ok(!code.includes(blogPosts[0].slug));
 }
 assert.ok(!home.includes('/api/casper/manage'));
 assert.ok(!blog.includes('/api/casper/manage'));
 assert.ok(admin.includes('/api/casper/manage'));
 assert.ok(!home.includes('blog-article-content'));
 assert.ok(blog.includes('blog-article-content'));
});
test('home stays small and the article and listing still render on the server',()=>{
 const home=preparePage({page:'home',initial,language:'tr'});
 assert.ok(!home.blog);
 assert.match(render(home),/chat-home-flame-title/);
 assert.ok(!render(home).includes('blog-article-content'));
 const post=blogPosts.find(p=>p.language==='tr');
 const article=preparePage({page:'article',language:'tr',slug:post.slug,initial});
 assert.equal(article.blog.post,post);
 assert.equal(article.blog.posts.length,0);
 assert.ok(article.blog.related.every(item=>!('sections' in item)));
 assert.match(render(article),/blog-article-content/);
 assert.ok(!render(article).includes('telegram-follow'));
 const listing=preparePage({page:'blog',language:'tr',initial,blogPage:1});
 assert.match(render(listing),/blog-list/);
 assert.ok(!render(listing).includes('telegram-follow'));
 assert.deepEqual(listing.blog.posts.map(p=>p.slug),blogPosts.filter(p=>p.language==='tr').slice(0,20).map(p=>p.slug));
 assert.ok(listing.blog.posts.every(item=>!('sections' in item)));
});
test('every published slug, paginated list and regional guide keeps its expected data',()=>{
 for(const post of blogPosts){
   const page=preparePage({page:'article',language:post.language,slug:post.slug});
   assert.equal(page.blog.post,post);
   assert.ok(page.blog.related.every(link=>link.slug!==post.slug));
 }
 for(const language of ['ur','tr','en']){
   const posts=blogPosts.filter(p=>(p.language||'ur')===language);
   const slugs=[];
   for(let i=1;i<=Math.ceil(posts.length/20);i++){
     const page=preparePage({page:'blog',language,blogPage:i});
     assert.ok(page.blog.posts.length<=20);
     slugs.push(...page.blog.posts.map(p=>p.slug));
   }
   assert.deepEqual(slugs,posts.map(p=>p.slug));
 }
 const region=preparePage({page:'region',city:{slug:'karachi'},lang:'ur'});
 assert.ok(region.guides.length>0);
 assert.ok(region.guides.every(p=>Object.keys(p).sort().join(',')==='slug,title'));
});
