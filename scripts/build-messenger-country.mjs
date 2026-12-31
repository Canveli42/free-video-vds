import {countryLookup as validateCountry} from '../lib/messenger-country.mjs';
import {readFile as readCountry} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {mkdir,writeFile,rename} from 'node:fs/promises';
import {ipv4Number} from '../lib/messenger-country.mjs';

// sapics/ip-location-db, user-country (PDDL 1.0), same revision as tr-ipv4.json.
const url='https://raw.githubusercontent.com/sapics/ip-location-db/e89e9d38ab3b0667c2742f4d0ccd5d72ffc2bc54/user-country/user-country-ipv4.csv';
const length=9420107, blob='d5713fc36cf96e3d3f9d89106c7eb80beb11ae8d';

export function packCountries(csv) {
  const rows=csv.trim().split(/\r?\n/);
  const data=Buffer.alloc(rows.length*10);
  let last=-1;
  for(const [i,line] of rows.entries()){
    const fields=line.split(',');
    const start=ipv4Number(fields[0]),end=ipv4Number(fields[1]),cc=fields[2];
    if(fields.length!==3 || start<=last || end<start || !/^[A-Z]{2}$/.test(cc))
      throw new Error('Invalid or overlapping country ranges');
    data.writeUInt32BE(start,i*10);
    data.writeUInt32BE(end,i*10+4);
    data.write(cc,i*10+8,2,'ascii');
    last=end;
  }
  return Buffer.concat([createHash('sha256').update(data).digest(),data]);
}

export async function downloadCountries(request=fetch) {
  const response=await request(url,{signal:AbortSignal.timeout(15000),redirect:'error'});
  if(!response.ok)throw new Error('Country dataset unavailable');
  const csv=Buffer.alloc(length);
  let offset=0;
  for await(const chunk of response.body){
    if(offset+chunk.length>length)throw new Error('Oversized country dataset');
    csv.set(chunk,offset);
    offset+=chunk.length;
  }
  if(offset!==length || createHash('sha1').update('blob '+length+'\0').update(csv).digest('hex')!==blob)
    throw new Error('Unexpected country data version');
  return packCountries(csv.toString('utf8'));
}

export async function buildMessengerCountry() {
  const old=new URL('../dist/messenger-ipv4.bin',import.meta.url);
  if(process.env.FV_REUSE_COUNTRIES==='1'){validateCountry(await readCountry(old));return}
  try{
    const data=await downloadCountries();
    validateCountry(data);
    const dir=new URL('../dist/',import.meta.url),tmp=new URL('messenger-ipv4.tmp',dir);
    await mkdir(dir,{recursive:true});
    await writeFile(tmp,data);
    await rename(tmp,new URL('messenger-ipv4.bin',dir));
    console.log('Messenger IPv4 ranges:',(data.length-32)/10);
  }catch(error){
    validateCountry(await readCountry(old));
    console.warn('Optional country update skipped:',error.message);
  }
}
