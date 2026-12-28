import {readFileSync} from 'node:fs';
import {isIPv4} from 'node:net';
import {createHash} from 'node:crypto';
import {isTurkishNetwork} from './turkey-networks.mjs';

// One row = inclusive start/end (big-endian IPv4) and two ASCII country letters.
// Approximate location for aggregate statistics and interface language, never authorization or routing.
export function ipv4Number(ip) {
  const addr=typeof ip==='string' ? ip.replace(/^::ffff:/i,'') : '';
  return isIPv4(addr) ? addr.split('.').reduce((n,x)=>n*256+Number(x),0) : -1;
}

export function countryLookup(file) {
  if(file.length<=32 || (file.length-32)%10 ||
     !createHash('sha256').update(file.subarray(32)).digest().equals(file.subarray(0,32)))
    throw new Error('Invalid country data');
  const data=file.subarray(32);
  return ip=>{
    const n=ipv4Number(ip);
    if(n<0)return 'ZZ';
    let lo=0,hi=data.length/10-1;
    while(lo<=hi){
      const mid=(lo+hi)>>>1, off=mid*10;
      if(n<data.readUInt32BE(off))hi=mid-1;
      else if(n>data.readUInt32BE(off+4))lo=mid+1;
      else return data.toString('ascii',off+8,off+10);
    }
    return 'ZZ';
  };
}

// DNS-only deployment. Call with Express req.ip, never a visitor-supplied
// geolocation header. The request path performs no network calls or IP logging.
function loadLookup() {
  try {
    return countryLookup(readFileSync(new URL('../dist/messenger-ipv4.bin',import.meta.url)));
  } catch {
    return ip=>isTurkishNetwork(ip)?'TR':'ZZ';
  }
}
export const messengerCountry=loadLookup();
