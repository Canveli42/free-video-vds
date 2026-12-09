import {chromium} from 'playwright';

const BASE='https://escortnews.eu';
const DELAY=Number(process.env.SCRAPE_DELAY||2000);
const TIMEOUT=Number(process.env.SCRAPE_TIMEOUT||180000);
let last=0,browser=null,context=null,page=null,fails=0,lastLen=0,lastTitle='';

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function polite(){const w=last+DELAY-Date.now();if(w>0)await sleep(w);last=Date.now()}

async function ensurePage(){
  if(page)return page;
  browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-dev-shm-usage','--disable-blink-features=AutomationControlled']});
  context=await browser.newContext({locale:'tr-TR',timezoneId:'Europe/Istanbul'});
  page=await context.newPage();
  return page;
}

async function reset(){try{await browser?.close()}catch{}browser=context=page=null}

async function fetchHtml(url){
  const p=await ensurePage();
  await polite();
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  const start=Date.now();
  let reloaded=false;
  while(Date.now()-start<TIMEOUT){
    await p.waitForTimeout(2000);
    try{
      const html=await p.content();
      lastLen=html.length;
      if(html.includes('data-escortid')||html.includes('profileArea')){fails=0;return html}
      lastTitle=await p.title();
      if(!/just a moment|bir dakika/i.test(lastTitle)&&html.length>60000){fails=0;return html}
    }catch{}
    if(!reloaded&&Date.now()-start>60000){
      reloaded=true;
      await p.reload({waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
    }
  }
  try{return await p.content()}catch{return ''}
}

const HASH=/289_351_([0-9a-f]{32})/;
const URLRE=/data-url="([^"]+)"/;
const IDRE=/data-escortid="(\d+)"/;
const CARD=/(?=<div[^>]*class="[^"]*EscortModel)/;

export async function listCity(url){
  const html=await fetchHtml(url);
  if(!html.includes('data-escortid')){
    if(++fails>=3)await reset();
    return [];
  }
  const ids=[...html.matchAll(/data-escortid="(\d+)"/g)].map(m=>({id:m[1],i:m.index}));
  const hashes=[...html.matchAll(/289_351_([0-9a-f]{32})/g)].map(m=>({h:m[1],i:m.index}));
  const urls=[...html.matchAll(/data-url="([^"]+)"/g)].map(m=>({u:m[1],i:m.index}));
  const pick=(arr,pos)=>{let best=null,bd=Infinity;for(const x of arr){const d=Math.abs(x.i-pos);if(d<bd){bd=d;best=x}}return best};
  const pickB=(arr,pos)=>{let best=null,bd=Infinity;for(const x of arr){if(x.i>=pos)continue;const d=pos-x.i;if(d<bd){bd=d;best=x}}return best};
  const byId=new Map();
  for(const h of hashes){
    const near=pickB(ids,h.i);
    if(!near||byId.has(near.id))continue;
    const u=pick(urls,near.i);
    if(!u)continue;
    byId.set(near.id,{escortId:near.id,thumbHash:h.h,detailUrl:u.u.startsWith('http')?u.u:BASE+u.u});
  }
  return [...byId.values()];
}

export async function detail(url){
  const html=await fetchHtml(url);
  if(!html.includes('profileArea'))return null;
  const phone=(html.match(/data-phone="([^"]+)"/)||html.match(/let phone = '([^']+)'/)||[])[1]||null;
  const name=(html.match(/<h1>([^<]+)<\/h1>/)||[])[1]?.trim()||null;
  const whatsapp=(html.match(/api\.whatsapp\.com\/send\?phone=(\d+)/)||[])[1]||null;
  const changed=(html.match(/Değiştirildi:<\/span>\s*([^<\s]+)/)||[])[1]||null;
  const age=(html.match(/Yaş:<\/span>\s*(\d+)/)||[])[1]||null;
  if(!name&&!phone)return null;
  return {name,phone:phone?phone.replace(/[^\d+]/g,''):null,whatsapp,changed,age:age?Number(age):null};
}

export async function close(){await reset()}
export {polite,fetchHtml};
export const lastFetch=()=>({length:lastLen,title:lastTitle});

if(process.argv[2]==='list'){
  const rows=await listCity(process.argv[3]||`${BASE}/tr/escorts/Cyprus/Kyrenia.html`);
  console.log(rows.length,'kart');
  for(const r of rows.slice(0,5))console.log(r.escortId,r.thumbHash.slice(0,8),r.detailUrl);
  if(!rows.length)console.log('teshis:',lastFetch());
  await close();
}
if(process.argv[2]==='detail'){
  console.log(await detail(process.argv[3]));
  await close();
}
