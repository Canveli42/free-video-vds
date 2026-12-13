import { messengerDays } from './messenger.mjs';

const shift = (day,n) => new Date(Date.parse(day+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const istanbul = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'});
export function setupCampaignStats(db){
  db.exec(`CREATE TABLE IF NOT EXISTS campaign_spend (
    day TEXT PRIMARY KEY, kurus INTEGER NOT NULL, conversations INTEGER NOT NULL,
    recorded_at INTEGER NOT NULL
  ) WITHOUT ROWID;
  CREATE TABLE IF NOT EXISTS campaign_status (id INTEGER PRIMARY KEY, started INTEGER NOT NULL);`);
  db.prepare('INSERT OR IGNORE INTO campaign_status VALUES (1,?)').run(Date.now());
}

// Only inputs from the authenticated panel, never a browser's acquisition payload.
export function saveCampaignSpend(db,{day,kurus,conversations},today){
  if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||day>today||day<shift(today,-6)
    ||!Number.isFinite(Date.parse(day))||shift(day,0)!==day)return false;
  const started=db.prepare('SELECT started FROM campaign_status WHERE id=1').get().started;
  if(day<istanbul.format(started))return false;
  if(!Number.isSafeInteger(kurus)||kurus<0||kurus>1e10||
     !Number.isSafeInteger(conversations)||conversations<0||conversations>1e8)return false;
  db.prepare(`INSERT INTO campaign_spend VALUES(?,?,?,?) ON CONFLICT(day) DO UPDATE SET
    kurus=excluded.kurus,conversations=excluded.conversations,recorded_at=excluded.recorded_at`)
    .run(day,kurus,conversations,Date.now());
  return true;
}
const byDate = list => new Map(list.map(item=>[item.day,item]));
const blank = () => ({visitors:0,entries:0,clickers:0,clicks:0,countries:[]});

export function campaignStats(db,start,end,today){
  const startedAt=db.prepare('SELECT started FROM campaign_status WHERE id=1').get().started;
  const first=istanbul.format(startedAt);
  const site=byDate(messengerDays(db,start,end,'site'));
  const tagged=byDate(messengerDays(db,start,end));
  const inputs=byDate(db.prepare(`SELECT day,kurus,conversations,recorded_at AS updated
    FROM campaign_spend WHERE day BETWEEN ? AND ?`).all(start,end));
  const days=[];
  for(let day=end;day>=start&&day>=first;day=shift(day,-1)){
    const messenger=tagged.get(day)||blank();
    const meta=inputs.get(day)||null;
    days.push({day,partial:day===first||day===today,site:site.get(day)||blank(),messenger,meta,
      cost:meta&&messenger.visitors?meta.kurus/100/messenger.visitors:null,
      ratio:meta?.conversations?100*messenger.visitors/meta.conversations:null});
  }
  return {days,startedAt};
}
