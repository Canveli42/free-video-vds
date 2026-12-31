import {isIP} from 'node:net';
import {requestFeed} from './feed-http.mjs';

export const maxProfiles=1000;
export const validName=name=>typeof name==='string'&&name.trim().length>0&&
  name.length<=100&&!/[\u0000-\u001f\u007f<>\u202a-\u202e\u2066-\u2069]/u.test(name);
export const adultAge=n=>Number.isInteger(n)&&n>=18&&n<=100;

// Endpoints are operator configuration only. No redirect, query credentials,
// URL from a request, or automatic fallback to the public site.
function safeURL(value){
  if(typeof value!=='string'||value.length>2048||!/^https:\/\/[^/]/i.test(value)||/[\s\\?#]/.test(value))return null;
  let url;
  try {url=new URL(value)}catch{return null}
  if(url.protocol!=='https:'||url.username||url.password||url.port||
     isIP(url.hostname)||!/^([a-z0-9-]+\.)+[a-z]{2,63}$/i.test(url.hostname)||
     /\.(?:localhost|local|internal)$/i.test(url.hostname))return null;
  return url;
}
export function feedSettings(env=process.env){
  const {SOURCE_FEED_URL:url,SOURCE_FEED_TOKEN:token,SOURCE_HTML_AUTHORIZED:authorized}=env;
  if(url!==undefined||token!==undefined){
    const endpoint=safeURL(url);
    if(!endpoint||typeof token!=='string'||!/^[A-Za-z0-9._~+/-]{1,4096}={0,2}$/.test(token))
      return {mode:'json',reason:'config'};
    return {mode:'json',endpoint,token};
  }
  if(authorized==='1')return {mode:'html'};
  return {mode:'disabled',reason:'unconfigured'};
}

function record(row){
  return row!==null&&typeof row==='object'&&!Array.isArray(row);
}

const fields=new Set(['escortId','detailUrl','thumbHash','name','phone','age','changed']);
export function parseFeed(value,endpoint){
  if(!record(value)||!Array.isArray(value.profiles)||!Number.isSafeInteger(value.count)||
     !Object.keys(value).every(key=>['complete','count','profiles'].includes(key)))return {reason:'format'};
  if(value.complete!==true||value.count!==value.profiles.length)return {reason:'partial'};
  if(!value.count)return {reason:'empty'};
  if(value.count>maxProfiles)return {reason:'format'};
  const cards=[],ids=new Set(),urls=new Set(),details=new Map();
  for(const row of value.profiles){
    if(!record(row)||!Object.keys(row).every(key=>fields.has(key)))return {reason:'format'};
    const {escortId,detailUrl,thumbHash=null,name,phone,age,changed=null}=row;
    const url=safeURL(detailUrl);
    if(typeof escortId!=='string'||!/^[1-9]\d{0,19}$/.test(escortId)||ids.has(escortId)||
       !url||![endpoint.hostname,'escortnews.eu','www.escortnews.eu'].includes(url.hostname)||
       url.pathname==='/'||urls.has(url.href)||url.href===endpoint.href||
       (thumbHash!==null&&(typeof thumbHash!=='string'||!/^[a-f0-9]{32}$/i.test(thumbHash))))
      return {reason:'format'};
    ids.add(escortId);
    urls.add(url.href);
    cards.push({escortId,detailUrl:url.href,thumbHash});
    if(!validName(name)||typeof phone!=='string'||!/^\+?[1-9]\d{7,14}$/.test(phone)||!adultAge(age)||
       (changed!==null&&(typeof changed!=='string'||changed.length>128||/[\u0000-\u001f<>]/.test(changed))))continue;
    details.set(escortId,{name:name.trim(),phone:phone.replace(/^\+/,''),age,changed});
  }
  return {cards,details,failed:cards.length-details.size};
}

export async function readJSON({endpoint,token}){
  const {body,...state}=await requestFeed(endpoint.href,{json:true,token});
  if(state.reason)return state;
  let value;
  try {value=JSON.parse(body)}catch{return {...state,reason:'format'}}
  return {...state,...parseFeed(value,endpoint)};
}
