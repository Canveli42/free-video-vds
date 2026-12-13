import {setupMessenger,recordMessengerEntry,recordMessengerClick} from './messenger.mjs';
import {setupCampaignStats} from './campaign-stats.mjs';
// Keep legacy first-touch groups separate from per-entry attribution.
function siteName(raw){
 const host=raw.toLowerCase().replace(/^www\./,'').replace(/\.$/,'');
 if(host.length>160 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(host))return '';
 if(/(^|\.)(freevideochatlive\.com|freevideochatonline\.com|local|internal|localhost)$/.test(host))return '';
 return host;
}
export function entrySource(input){
 const group=classifySource(input);
 if(group==='campaign'){
   const tag=clean(input.source);
   if(siteName(tag))return 'tag:'+siteName(tag);
   if(/^[a-z][a-z0-9_-]{0,39}$/.test(tag))return 'tag:'+tag;
 }
 if(group==='referral'){
   const host=siteName(new URL(input.referrer).hostname);
   if(host)return 'web:'+host;
 }
 return group;
}
export function contactSource(db,day,token){
 const row=typeof token==='string' && /^[0-9a-f-]{36}$/i.test(token)
   ? db.prepare('SELECT origin_key,id FROM traffic_entries WHERE day=? AND entry_id=? LIMIT 1').get(day,token) : null;
 db.prepare(`INSERT INTO referral_daily(day,origin_key,clicks) VALUES(?,?,1)
   ON CONFLICT(day,origin_key) DO UPDATE SET clicks=clicks+1`).run(day,row?.origin_key||'unmatched');
 if(row)recordMessengerClick(db,day,row.id,'site');
 if(row?.origin_key==='messenger')recordMessengerClick(db,day,row.id);
}
function details(db,start,end,unified=false){
 const grouped=`SELECT origin_key AS key, SUM(visitors) AS visitors, SUM(entries) AS entries,
   SUM(clicks) AS clicks FROM referral_daily WHERE day BETWEEN ? AND ? GROUP BY origin_key`;
 // Bound the response while retaining all counts, even with many distinct referral tags.
 const results=db.prepare(unified ? `WITH ranked AS (
   SELECT *, ROW_NUMBER() OVER (ORDER BY entries DESC,clicks DESC,key) AS n FROM (${grouped})
 ) SELECT CASE WHEN n>500 AND key<>'unmatched' THEN 'overflow' ELSE key END AS key,
   SUM(visitors) AS visitors, SUM(entries) AS entries, SUM(clicks) AS clicks FROM ranked GROUP BY 1`
   : grouped+' ORDER BY visitors DESC, clicks DESC, key LIMIT 500').all(start,end);
 return results.map(r=>({...r,label:r.key==='unmatched'?'Eşleşmeyen tıklama':
   r.key.startsWith('tag:')?'Etiket · '+r.key.slice(4):
   r.key.startsWith('web:')?r.key.slice(4):sourceLabels[r.key]||'Diğer'}));
}
export const sourceLabels = {messenger:'Messenger · Damla',google:'Google arama',google_ads:'Google reklam',facebook:'Facebook organik / etiketsiz',facebook_ads:'Facebook reklam',instagram:'Instagram',tiktok:'TikTok',youtube:'YouTube',bing:'Bing arama',yandex:'Yandex arama',whatsapp:'WhatsApp',telegram:'Telegram',campaign:'Diğer kampanyalar',referral:'Diğer siteler',direct:'Doğrudan / bilinmeyen'};
const clean=v=>typeof v==='string'?v.slice(0,256).trim().toLowerCase():'';
const paidSocialMedium=v=>/^(cpc|ppc|cpm|cpv|paid|paid_social|paidsocial|paid-social|social_paid|social_cpc|display)$/.test(v);
export function classifySource(input={}) {
  if(!input||typeof input!=='object')return 'direct';
  const src=clean(input.source),medium=clean(input.medium);
  if(input.googleAd===true)return 'google_ads';
  if(src){
    if(src==='messenger_damla')return 'messenger';
    if(['google','googleads','adwords'].includes(src))return /^(cpc|ppc|paid|paidsearch|paid_search|display)$/.test(medium)||src!=='google'?'google_ads':'google';
    const aliases={fb:'facebook',ig:'instagram',yt:'youtube',wa:'whatsapp',tg:'telegram'};
    const key=aliases[src]||src;
    if(key==='facebook_ads'||key==='facebook-ads')return 'facebook_ads';
    if(key==='facebook')return paidSocialMedium(medium)?'facebook_ads':'facebook';
    if(['instagram','tiktok','youtube','bing','yandex','whatsapp','telegram'].includes(key))return key;
    return 'campaign';
  }
  let host;try{const u=new URL(input.referrer);if(!['http:','https:'].includes(u.protocol))return 'direct';host=u.hostname.toLowerCase()}catch{return 'direct'}
  const domain=d=>host===d||host.endsWith('.'+d);
  if(['freevideochatlive.com','freevideochatonline.com'].some(domain))return 'direct';
  if(/^(www\.)?google\.(com|com\.tr|co\.uk|de|fr|co\.in|com\.pk|com\.bd|ca|com\.au)$/.test(host))return 'google';
  for(const [key,domains] of Object.entries({facebook:['facebook.com','fb.com'],instagram:['instagram.com'],tiktok:['tiktok.com'],youtube:['youtube.com','youtu.be'],bing:['bing.com'],yandex:['yandex.com','yandex.ru','yandex.com.tr'],whatsapp:['whatsapp.com','wa.me'],telegram:['telegram.org','t.me']}))if(domains.some(domain))return key==='facebook'&&paidSocialMedium(medium)?'facebook_ads':key;
  return 'referral';
}
export function setupTraffic(db){
 setupMessenger(db);
 setupCampaignStats(db);
 db.exec(`CREATE TABLE IF NOT EXISTS traffic_sources(id TEXT NOT NULL,day TEXT NOT NULL,source TEXT NOT NULL,first_seen INTEGER NOT NULL,PRIMARY KEY(id,day)); CREATE INDEX IF NOT EXISTS traffic_sources_day ON traffic_sources(day); CREATE TABLE IF NOT EXISTS source_daily_archive(day TEXT NOT NULL,source TEXT NOT NULL,total INTEGER NOT NULL,PRIMARY KEY(day,source)); CREATE TABLE IF NOT EXISTS traffic_meta(key TEXT PRIMARY KEY,value INTEGER NOT NULL);`);db.prepare("INSERT OR IGNORE INTO traffic_meta VALUES('started',?)").run(Date.now());
 db.exec(`CREATE TABLE IF NOT EXISTS traffic_entries(
   day TEXT NOT NULL,id TEXT NOT NULL,entry_id TEXT NOT NULL,PRIMARY KEY(day,id,entry_id)
 );`);
 if(!db.prepare('PRAGMA table_info(traffic_entries)').all().some(c=>c.name==='origin_key'))
   db.exec('ALTER TABLE traffic_entries ADD COLUMN origin_key TEXT');
 db.exec(`CREATE INDEX IF NOT EXISTS traffic_entry_lookup ON traffic_entries(day,entry_id);
 CREATE INDEX IF NOT EXISTS traffic_entry_origin ON traffic_entries(day,id,origin_key);
 CREATE TABLE IF NOT EXISTS referral_daily(day TEXT NOT NULL,origin_key TEXT NOT NULL,
   visitors INTEGER NOT NULL DEFAULT 0,entries INTEGER NOT NULL DEFAULT 0,clicks INTEGER NOT NULL DEFAULT 0,
   PRIMARY KEY(day,origin_key));`);
 db.prepare("INSERT OR IGNORE INTO traffic_meta VALUES('detail_started',?)").run(Date.now());
 const archiveColumns=new Set(db.prepare('PRAGMA table_info(source_daily_archive)').all().map(column=>column.name));
 for(const column of ['entries','returning_days','repeat_entries']){
  if(!archiveColumns.has(column))db.exec('ALTER TABLE source_daily_archive ADD COLUMN '+column+' INTEGER NOT NULL DEFAULT 0');
 }
 db.prepare("INSERT OR IGNORE INTO traffic_meta VALUES('entries_started',?)").run(Date.now());
}
export function recordSource(db,id,day,input,now=Date.now(),entryId,country){
 const insertSource=()=>db.prepare('INSERT OR IGNORE INTO traffic_sources(id,day,source,first_seen) VALUES(?,?,?,?)').run(id,day,classifySource(input),now);
 if(!entryId){insertSource();return}
 db.exec('BEGIN IMMEDIATE');
 try{
  insertSource();
  const key=entrySource(input);
  const added=db.prepare('INSERT OR IGNORE INTO traffic_entries(day,id,entry_id,origin_key) VALUES(?,?,?,?)').run(day,id,entryId,key);
  if(added.changes){
    recordMessengerEntry(db,day,id,country,'site');
    if(key==='messenger')recordMessengerEntry(db,day,id,country);
    const seen=db.prepare('SELECT 1 FROM traffic_entries WHERE day=? AND id=? AND origin_key=? AND entry_id<>? LIMIT 1').get(day,id,key,entryId);
    db.prepare(`INSERT INTO referral_daily(day,origin_key,visitors,entries) VALUES(?,?,?,1)
      ON CONFLICT(day,origin_key) DO UPDATE SET visitors=visitors+excluded.visitors,entries=entries+1`).run(day,key,seen?0:1);
  }
  db.exec('COMMIT');
 }catch(error){db.exec('ROLLBACK');throw error}
}
export function sourceReport(db,range,today,unified=false){
 const offset=range==='yesterday'?1:range==='7d'?6:0;
 const shift=n=>new Date(Date.parse(today+'T12:00:00Z')-n*86400000).toISOString().slice(0,10);
 const start=shift(offset),end=range==='yesterday'?start:today;
 const rows=db.prepare(`
 WITH entry_counts AS (
   SELECT day,id,COUNT(*) AS entries FROM traffic_entries WHERE day BETWEEN ? AND ? GROUP BY day,id
 ), live AS (
   SELECT s.source,COUNT(*) AS count,SUM(COALESCE(e.entries,0)) AS entries,
     SUM(COALESCE(e.entries,0)>1) AS returning_days,SUM(MAX(COALESCE(e.entries,0)-1,0)) AS repeat_entries
   FROM traffic_sources s LEFT JOIN entry_counts e ON s.day=e.day AND s.id=e.id
   WHERE s.day BETWEEN ? AND ? GROUP BY s.source
 ), combined AS (
   SELECT source,count,entries,returning_days,repeat_entries FROM live
   UNION ALL
   SELECT source,total,entries,returning_days,repeat_entries FROM source_daily_archive WHERE day BETWEEN ? AND ?
 )
 SELECT source,SUM(count) AS count,SUM(entries) AS entries,SUM(returning_days) AS "returning",
   SUM(repeat_entries) AS repeatEntries FROM combined GROUP BY source ORDER BY count DESC,source
 `).all(start,end,start,end,start,end).map(row=>({...row,label:sourceLabels[row.source]||'Diğer'}));
 const totals=rows.reduce((sum,row)=>({
   total:sum.total+row.count,entries:sum.entries+row.entries,
   returning:sum.returning+row.returning,repeatEntries:sum.repeatEntries+row.repeatEntries
 }),{total:0,entries:0,returning:0,repeatEntries:0});
 const timestamp=key=>new Date(db.prepare('SELECT value FROM traffic_meta WHERE key=?').get(key).value).toISOString();
 const report={details:details(db,start,end,unified),detailStartedAt:timestamp('detail_started'),rows,...totals,start,end,startedAt:timestamp('started'),entriesStartedAt:timestamp('entries_started')};
 return unified ? unifiedReport(db,report) : report;
}

// Daily unique visitors and repeat entries come from the first-touch totals.
// Per-site rows count each individual entry once, including pre-upgrade entries.
function unifiedReport(db,report){
 const {start,end,detailStartedAt,entriesStartedAt,total,entries,repeatEntries,returning}=report;
 const cutoff=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date(detailStartedAt));
 const byKey=new Map(report.details.map(r=>[r.key,r]));
 const overflow=byKey.get('overflow');
 if(overflow){overflow.label='Diğer kaynaklar (ilk 500 dışında)';overflow.visitors=null}
 if(start<=cutoff){
   // Exclude all already-attributed entries. A browser seen on both sides of
   // the cutover counts once for the same source on the same Istanbul day.
   const older=db.prepare(`
    WITH previous AS (
      SELECT s.day,s.id,s.source,COUNT(e.entry_id) AS hits
      FROM traffic_sources s LEFT JOIN traffic_entries e ON e.day=s.day AND e.id=s.id
      WHERE s.day BETWEEN ? AND ? AND e.origin_key IS NULL
        AND (e.entry_id IS NOT NULL OR s.first_seen < ?)
      GROUP BY s.day,s.id,s.source
    ), parts AS (
      SELECT p.source, SUM(NOT EXISTS(SELECT 1 FROM traffic_entries d
         WHERE d.day=p.day AND d.id=p.id AND d.origin_key=p.source)) AS visitors,
         SUM(p.hits) AS entries FROM previous p GROUP BY p.source
      UNION ALL
      SELECT source,total,entries FROM source_daily_archive
        WHERE day BETWEEN ? AND ? AND day < ?
    ) SELECT source,SUM(visitors) AS visitors,SUM(entries) AS entries FROM parts GROUP BY source
   `).all(start,end<cutoff?end:cutoff,Date.parse(detailStartedAt),start,end,cutoff);
   for(const old of older){
     const row=byKey.get(old.source)||{key:old.source,label:sourceLabels[old.source]||'Diğer',visitors:0,entries:0,clicks:null};
     row.visitors+=old.visitors;
     row.entries+=old.entries;
     byKey.set(row.key,row);
   }
 }
 const count=field=>[...byKey.values()].reduce((n,r)=>n+(r[field]??0),0);
 // Compaction retains the first-touch totals but not the raw cutover-day joins.
 // Report any remaining history explicitly, never assign it to a guessed site.
 const missingEntries=entries-count('entries');
 const loggedClicks=db.prepare('SELECT COALESCE(SUM(total),0) AS n FROM clicks WHERE day BETWEEN ? AND ?').get(start,end).n;
 const matched=count('clicks');
 if(missingEntries>0||loggedClicks>matched){
   byKey.set('history',{key:'history',label:'Kaynak ayrıntısı bulunmayan kayıtlar',visitors:null,
     entries:Math.max(missingEntries,0),clicks:loggedClicks>matched?loggedClicks-matched:null});
 }
 const rows=[...byKey.values()].sort((a,b)=>b.entries-a.entries||(b.clicks||0)-(a.clicks||0));
 return {start,end,detailStartedAt,entriesStartedAt,total,entries,repeatEntries,returning,
   clicks:Math.max(loggedClicks,matched),rows};
}
