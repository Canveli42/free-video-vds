// Store a fixed source category, never complete referrer URLs or campaign identifiers.
export const sourceLabels = {google:'Google arama',google_ads:'Google reklam',facebook:'Facebook organik / etiketsiz',facebook_ads:'Facebook reklam',instagram:'Instagram',tiktok:'TikTok',youtube:'YouTube',bing:'Bing arama',yandex:'Yandex arama',whatsapp:'WhatsApp',telegram:'Telegram',campaign:'Diğer kampanyalar',referral:'Diğer siteler',direct:'Doğrudan / bilinmeyen'};
const clean=v=>typeof v==='string'?v.slice(0,256).trim().toLowerCase():'';
const paidSocialMedium=v=>/^(cpc|ppc|cpm|cpv|paid|paid_social|paidsocial|paid-social|social_paid|social_cpc|display)$/.test(v);
export function classifySource(input={}) {
  if(!input||typeof input!=='object')return 'direct';
  const src=clean(input.source),medium=clean(input.medium);
  if(input.googleAd===true)return 'google_ads';
  if(src){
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
export function setupTraffic(db){db.exec(`CREATE TABLE IF NOT EXISTS traffic_sources(id TEXT NOT NULL,day TEXT NOT NULL,source TEXT NOT NULL,first_seen INTEGER NOT NULL,PRIMARY KEY(id,day)); CREATE INDEX IF NOT EXISTS traffic_sources_day ON traffic_sources(day); CREATE TABLE IF NOT EXISTS source_daily_archive(day TEXT NOT NULL,source TEXT NOT NULL,total INTEGER NOT NULL,PRIMARY KEY(day,source)); CREATE TABLE IF NOT EXISTS traffic_meta(key TEXT PRIMARY KEY,value INTEGER NOT NULL);`);db.prepare("INSERT OR IGNORE INTO traffic_meta VALUES('started',?)").run(Date.now())}
export function recordSource(db,id,day,input,now=Date.now()){db.prepare('INSERT OR IGNORE INTO traffic_sources(id,day,source,first_seen) VALUES(?,?,?,?)').run(id,day,classifySource(input),now)}
export function sourceReport(db,range,today){
 const offset=range==='yesterday'?1:range==='7d'?6:0;
 const shift=n=>new Date(Date.parse(today+'T12:00:00Z')-n*86400000).toISOString().slice(0,10);
 const start=shift(offset),end=range==='yesterday'?start:today;
 const rows=db.prepare(`SELECT source,SUM(count) count FROM (SELECT source,COUNT(*) count FROM traffic_sources WHERE day>=? AND day<=? GROUP BY source UNION ALL SELECT source,SUM(total) count FROM source_daily_archive WHERE day>=? AND day<=? GROUP BY source) GROUP BY source ORDER BY count DESC,source`).all(start,end,start,end).map(r=>({...r,label:sourceLabels[r.source]||'Diğer'}));
 return {rows,total:rows.reduce((s,r)=>s+r.count,0),start,end,startedAt:new Date(db.prepare("SELECT value FROM traffic_meta WHERE key='started'").get().value).toISOString()};
}
