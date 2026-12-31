// This optional HTML reader is off until the operator has source permission.
import {requestFeed} from './feed-http.mjs';
import {adultAge,validName,maxProfiles} from './feed-json.mjs';

const base='https://escortnews.eu';
const delay=Math.max(4000,Number(process.env.SCRAPE_DELAY)||4000);
let last=0,diagnostic={reason:'',status:0,length:0};
export const lastFetch=()=>({...diagnostic});
export async function polite(){
  const wait=last+delay-Date.now();
  if(wait>0)await new Promise(r=>setTimeout(r,wait));
  last=Date.now();
}
function allowed(address,relative=base) {
  try{
    if(typeof address!=='string'||!address.trim()||address.length>2048||/[\u0000-\u001f\\]/.test(address))return null;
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
export async function fetchHtml(url) {
  const current=allowed(url);
  diagnostic={reason:'',status:0,length:0};
  if(process.env.SOURCE_HTML_AUTHORIZED!=='1'||!current||!/^https:\/\//i.test(url)){
    diagnostic.reason='config';
    return '';
  }
  await polite();
  const {body,...state}=await requestFeed(current);
  diagnostic={...state,url:current,length:body?.length||0};
  if(!state.reason)diagnostic.reason=pageReason(state.status,body);
  return diagnostic.reason?'':body;
}
function attributes(tag) {
  const attrs=new Map();
  for(const m of tag.matchAll(/(?:^|\s)([a-z][\w-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>=\x60]+))/gi))
    attrs.set(m[1].toLowerCase(),decode(m[2]??m[3]??m[4]));
  return attrs;
}
// The original listing places the URL on a neighbouring element, sometimes
// before the ID, and the 289x351 thumbnail after the ID. Match only within
// one thumbnail interval so a missing link cannot borrow the next contact.
function archivedCards(html,url,markers){
  if(!markers.length||!html.includes('289_351_'))return null;
  const hashes=[...html.matchAll(/289_351_([0-9a-f]{32})/gi)];
  if(hashes.length!==markers.length)return null;
  const rows=[], seen=new Set(), destinations=new Set();
  let start=0;
  for(const [i,h] of hashes.entries()){
    const marker=markers[i];
    if(marker.index<start||marker.index>=h.index)return null;
    const fields=attributes(marker[0]);
    const id=fields.get('data-escortid');
    if(!id)return null;
    if(!/^[1-9]\d{0,19}$/.test(id)||seen.has(id))return [];
    const segment=html.slice(start,h.index);
    const links=new Set();
    for(const a of segment.matchAll(/\sdata-url\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)){
      const raw=decode(a[1]??a[2]);
      const link=allowed(raw,url);
      if(raw.startsWith('#')||!link||link===url||new URL(link).pathname==='/')return [];
      links.add(link);
    }
    if(!links.size)return null;
    if(links.size!==1)return [];
    const [detailUrl]=links;
    if(destinations.has(detailUrl))return [];
    seen.add(id);
    destinations.add(detailUrl);
    rows.push({escortId:id,thumbHash:h[1],detailUrl});
    start=h.index+h[0].length;
  }
  return rows;
}
export function parseCards(html,url=base) {
  if(pageReason(200,html))return [];
  const clean=html.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  const markers=[...clean.matchAll(/<[a-z][^<>]*\sdata-escort-?id\s*=\s*[^<>]*>/gi)];
  if(markers.length>maxProfiles)return [];
  const archived=archivedCards(clean,url,markers);
  if(archived!==null)return archived;
  const containers=[...clean.matchAll(/<(?:div|article|li)\b[^<>]*\sclass\s*=\s*(?:"[^"]*\bEscortModel\b[^"]*"|'[^']*\bEscortModel\b[^']*')[^<>]*>/gi)];
  let parent=-1;
  const byId=new Map(), destinations=new Map();
  for(const [i,marker] of markers.entries()){
    const a=attributes(marker[0]);
    const id=a.get('data-escortid')||a.get('data-escort-id');
    if(!/^[1-9]\d{0,19}$/.test(id||''))return [];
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
    if(!address||address.startsWith('#'))return [];
    const target=allowed(address,url);
    if(!target||target===url||new URL(target).pathname==='/')return [];
    if(destinations.has(target)&&destinations.get(target)!==id)return [];
    if(byId.has(id))return [];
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
  const digits=s=>{
    if(!s||!/^\+?[\d\s().-]+$/.test(s))return null;
    const n=s.replace(/\D/g,'');
    return /^[1-9]\d{7,14}$/.test(n)?n:null;
  };
  const phone=digits(html.match(/\bdata-phone\s*=\s*["']([^"']+)["']/i)?.[1]||html.match(/let phone\s*=\s*['"]([^'"]+?)['"]/)?.[1]);
  const whatsapp=digits(html.match(/(?:api\.whatsapp\.com\/send\?phone=|wa\.me\/)\+?(\d+)/i)?.[1]);
  const name=decode(html.match(/<h1\b[^>]*>([^<]+)<\/h1>/i)?.[1]||'');
  if(!validName(name)||!(phone||whatsapp))return null;
  const changed=html.match(/Değiştirildi:<\/span>\s*([^<\s]+)/)?.[1]||null;
  const reported=html.match(/Yaş:<\/span>\s*([^<]*)/i)?.[1]?.trim().replace(/^(\d{1,3})\s+yaş(?:ında)?$/iu,'$1');
  const age=reported===undefined?null:Number(reported);
  if(age!==null&&!adultAge(age))return null;
  return {name,phone,whatsapp,changed,age};
}
export async function detail(url){
  const html=await fetchHtml(url);
  if(!html)return null;
  const row=parseDetail(html);
  if(!row)diagnostic.reason='format';
  return row;
}
