// Legacy logs are no longer written. Only remove expired daily files in the application's log directory.
import {lstatSync,readdirSync,unlinkSync} from 'node:fs';
import {join} from 'node:path';
export function expireRedirectLogs(dataDir,today){
 const dir=join(dataDir,'cloak');
 const cutoff=new Date(Date.parse(today+'T12:00:00Z')-6*86400000).toISOString().slice(0,10);
 try{
   if(!lstatSync(dir).isDirectory())return;
   for(const f of readdirSync(dir,{withFileTypes:true})){
     if(f.isFile()&&/^\d{4}-\d\d-\d\d\.jsonl$/.test(f.name)&&f.name.slice(0,10)<cutoff){
       unlinkSync(join(dir,f.name));
     }
   }
 }catch(error){if(error.code!=='ENOENT')throw error}
}
