// Public catalogue reader. A verification page is never an empty catalogue.
// Do not accept cross-site redirects or persist identifiers from an error page.
import {browserFetch, closeBrowser} from './cf-session.mjs';

const base='https://escortnews.eu';
const delay=Math.max(4000,Number(process.env.SCRAPE_DELAY)||4000);
const maxSize=6*1024*1024;
let last=0,diagnostic={reason:'',status:0,length:0,title:''};
export const lastFetch=()=>({...diagnostic});
export async function close(){ await closeBrowser(); }
export async function polite(){
  const wait=last+delay+Math.floor(Math.random()*2000)-Date.now();
  if(wait>0)await new Promise(r=>setTimeout(r,wait));
  last=Date.now();
}
function allowed(address,relative=base) {
  try{
    if(!address)return null;
    const u=new URL(address,relative);
    if(u.protocol!=='https:'||!['escortnews.eu','www.escortnews.eu'].includes(u.hostname)||u.port||u.username||u.password)return null;
    u.hash='';
    return u.href;
  }catch{return null}
}
function decode(s=''){
  return s.replace(/&(?:amp|#38);/gi,'&').replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&nbsp;/gi,' ').trim();
}
export function pageReason(status,html='',challenge=false) {
  const title=(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||'';
  if(challenge||[401,403,407,429].includes(status)||/just a moment|attention required|bir dakika|security verification|access denied|captcha required|verify you are human/i.test(title)||/\/cdn-cgi\/challenge-platform\/[^"'\s]*orchestrate|_cf_chl_opt\s*=/.test(html))return 'blocked';
  if(/age verification|age check|login required|sign in|yaş doğrula/i.test(title))return 'consent';
  if(status>=500)return 'upstream';
  if(status!==200)return 'http';
  return html.trim()?'':'empty';
}
async function readBody(res) {
  if(Number(res.headers.get('content-length'))>maxSize)throw Error('size');
  const chunks=[];let length=0;
  for await(const part of res.body){
    length+=part.byteLength;
    if(length>maxSize)throw Error('size');
    chunks.push(part);
  }
  return Buffer.concat(chunks).toString('utf8');
}
export async function fetchHtml(url,{retried=false}={}) {
  diagnostic={reason:'',status:0,length:0,title:''};
  let current=allowed(url);
  if(!current) return '';
  try{
    if(process.env.CF_NO_BROWSER!=='1'){
      const r=await browserFetch(current);
      if(r){
        diagnostic.status=r.status||200;
        diagnostic.length=r.html.length;
        diagnostic.reason=r.html?pageReason(r.status||200,r.html):'blocked';
        diagnostic.url=current;
        if(!diagnostic.reason) return r.html;
        return '';
      }
    }
    for(let step=0;step<4&&current;step++){
      await polite();
      const res=await fetch(current,{redirect:'manual',signal:AbortSignal.timeout(30000),headers:{Accept:'text/html,application/xhtml+xml'}});
      diagnostic.status=res.status;
      if([301,302,303,307,308].includes(res.status)){
        current=allowed(res.headers.get('location'),current);
        await res.body?.cancel();
        continue;
      }
      if(res.status!==200||res.headers.get('cf-mitigated')==='challenge'){
        diagnostic.reason=pageReason(res.status,'',res.headers.get('cf-mitigated')==='challenge');
        await res.body?.cancel();return '';
      }
      const html=await readBody(res);
      diagnostic.length=html.length;
      diagnostic.reason=pageReason(res.status,html);
      diagnostic.url=current;
      return diagnostic.reason?'':html;
    }
    diagnostic.reason='http';
  }catch(err){
    diagnostic.reason=err.message==='size'?'format':/Abort|Timeout/.test(err.name)?'timeout':'network';
  }
  return '';
}
function attributes(tag) {
  const attrs=new Map();
  for(const m of tag.matchAll(/(?:^|\s)([a-z][\w-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>=\x60]+))/gi))
    attrs.set(m[1].toLowerCase(),decode(m[2]??m[3]??m[4]));
  return attrs;
}
export function parseCards(html,url=base) {
  if(pageReason(200,html))return [];
  const clean=html.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  const markers=[...clean.matchAll(/<[a-z][^<>]*\sdata-escort-?id\s*=\s*[^<>]*>/gi)];
  const containers=[...clean.matchAll(/<(?:div|article|li)\b[^<>]*\sclass\s*=\s*(?:"[^"]*\bEscortModel\b[^"]*"|'[^']*\bEscortModel\b[^']*')[^<>]*>/gi)];
  let parent=-1;
  const byId=new Map(), destinations=new Map();
  for(const [i,marker] of markers.entries()){
    const a=attributes(marker[0]);
    const id=a.get('data-escortid')||a.get('data-escort-id');
    if(!/^\d{1,20}$/.test(id||''))continue;
    while(parent+1<containers.length&&containers[parent+1].index<=marker.index)parent++;
    const start=parent>=0&&containers[parent].index>(markers[i-1]?.index??-1) ? containers[parent].index : marker.index;
    const end=Math.min(markers[i+1]?.index??clean.length,containers[parent+1]?.index??clean.length);
    const block=clean.slice(start,end);
    let address=a.get('data-url')||(a.get('href')?.startsWith('#')?'':a.get('href'));
    if(!address) {
      for(const item of block.matchAll(/<[a-z][^<>]*\sdata-url\s*=[^<>]*>/gi)){
        address=attributes(item[0]).get('data-url');
        if(address)break;
      }
    }
    if(!address||address.startsWith('#'))continue;
    const target=allowed(address,url);
    if(!target||target===url||new URL(target).pathname==='/')continue;
    if(destinations.has(target)&&destinations.get(target)!==id)return [];
    if(byId.has(id)&&byId.get(id).detailUrl!==target)return [];
    destinations.set(target,id);
    const thumbHash=block.match(/\b\d{2,4}_\d{2,4}_([0-9a-f]{32})/i)?.[1]||null;
    byId.set(id,{escortId:id,detailUrl:target,thumbHash});
  }
  return [...byId.values()];
}
export async function listCity(url){
  const html=await fetchHtml(url);
  if(!html)return [];
  const rows=parseCards(html,diagnostic.url);
  if(!rows.length)diagnostic.reason='format';
  return rows;
}
export function parseDetail(html){
  if(pageReason(200,html)||!html.includes('profileArea'))return null;
  const digits=s=>{const n=s?.replace(/\D/g,'');return n&&/^\d{8,15}$/.test(n)?n:null};
  const phone=digits(html.match(/\bdata-phone\s*=\s*["']([^"']+)["']/i)?.[1]||html.match(/let phone\s*=\s*['"]([^'"]+?)['"]/)?.[1]);
  const whatsapp=digits(html.match(/(?:api\.whatsapp\.com\/send\?phone=|wa\.me\/)\+?(\d+)/i)?.[1]);
  const name=decode(html.match(/<h1\b[^>]*>([^<]+)<\/h1>/i)?.[1]||'').slice(0,100);
  if(!(phone||whatsapp))return null;
  const changed=html.match(/Değiştirildi:<\/span>\s*([^<\s]+)/)?.[1]||null;
  const age=Number(html.match(/Yaş:<\/span>\s*(\d+)/)?.[1])||null;
  if(age!==null&&(age<18||age>100))return null;
  return {name,phone,whatsapp,changed,age};
}
export async function detail(url){
  const html=await fetchHtml(url);
  if(!html)return null;
  const row=parseDetail(html);
  if(!row)diagnostic.reason='format';
  return row;
}
