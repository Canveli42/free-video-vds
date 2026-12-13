import {isIPv4} from 'node:net';
import ranges from './tr-ipv4.json' with {type:'json'};

// Turkish ranges from sapics/ip-location-db (user-country, PDDL 1.0).
// https://github.com/sapics/ip-location-db/blob/e89e9d38ab3b0667c2742f4d0ccd5d72ffc2bc54/user-country/user-country-ipv4.csv
// The origin has a single IPv4 A record. No visitor address leaves this process.
// This is an approximate language hint only. Never use it for authorization.
export function isTurkishNetwork(ip) {
  if (typeof ip !== 'string') return false;
  const address=ip.replace(/^::ffff:/i,'');
  if (!isIPv4(address)) return false;
  const value=address.split('.').reduce((n,octet)=>n*256+Number(octet),0);
  let lo=0,hi=ranges.length-1;
  while(lo<=hi){
    const mid=(lo+hi)>>>1;
    const [first,last]=ranges[mid];
    if(value<first)hi=mid-1;
    else if(value>last)lo=mid+1;
    else return true;
  }
  return false;
}

export function languageCountry(req) {
  const country=req.get('CF-IPCountry');
  if(country && /^[a-z]{2}$/i.test(country) && country.toUpperCase()!=='XX')return country.toUpperCase();
  return isTurkishNetwork(req.ip)?'TR':'';
}

// Sent only with the authenticated health response, no address or identifier.
export function connectionSummary(req) {
  return {
    cloudflare:Boolean(req.get('CF-Ray')),
    turkey:languageCountry(req)==='TR',
    localTurkey:isTurkishNetwork(req.ip)
  };
}
