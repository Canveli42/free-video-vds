import {useEffect,useState} from 'react';
type Health={at:string;status:'ok'|'warning'|'critical';cpu:number|null;memory:number|null;disk:number|null;diskFree:number|null;diskTotal:number|null;memoryTotal:number;dbBytes:number;dbOk:boolean;backup:{lastBackup:string|null;lastDatabaseBackup:string|null;verified:boolean;retentionDays:number;logAvailable:boolean};usage?:{logBytes:number|null;logFiles:number|null;support:number|null;pending:number|null;visitors:number|null;entries:number|null;referrals:number|null};connection?:{cloudflare:boolean;turkey:boolean;localTurkey:boolean};warnings:string[]};
const count=(n:number|null)=>n==null?'—':n.toLocaleString('tr-TR');
const size=(n:number|null)=>n===null?'—':n>0&&n<1024**2?Math.ceil(n/1024).toLocaleString('tr-TR')+' KB':n>=1024**3?(n/1024**3).toFixed(2)+' GB':(n/1024**2).toFixed(1)+' MB';
const date=(s:string|null)=>s?new Date(s).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'}):'Henüz yok';
export default function SystemHealth({syncInfo}:{syncInfo?:{lastComplete:number; stale:boolean; feedMode:string}}){
 const [data,setData]=useState<Health|null>(null),[error,setError]=useState(false);
 const syncWarning=syncInfo?.feedMode==='disabled'||syncInfo?.stale;
 useEffect(()=>{let stopped=false,busy=false;const controller=new AbortController();
 async function refresh(){if(busy||document.visibilityState==='hidden')return;busy=true;try{const response=await fetch('/api/casper/manage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'health'}),signal:controller.signal});if(!response.ok)throw Error();const next=await response.json();if(!stopped){setData(next);setError(false)}}catch{if(!stopped)setError(true)}finally{busy=false}}
 void refresh();const timer=window.setInterval(refresh,60000);document.addEventListener('visibilitychange',refresh);return()=>{stopped=true;controller.abort();clearInterval(timer);document.removeEventListener('visibilitychange',refresh)};
 },[]);
 return <section className="traffic-panel" aria-labelledby="system-health-title"><div className="traffic-heading"><div><h2 id="system-health-title">Sunucu ve otomatik bakım</h2><p>CPU, RAM, disk ve yerel yedekler</p></div>{data&&<strong role="status">{data.status==='critical'?'Kritik durum':data.status==='warning'||syncWarning?'Kontrol gerekli':'Normal'}</strong>}</div>
 {syncWarning&&<p role="status" className="manual-error">{syncInfo?.feedMode==='disabled'?'Otomatik veri çekme kapalı.':'Tam kaynak güncellemesi bekleniyor.'} <a href="#source-title">Kaynak takibini aç</a></p>}
 {error&&<p role="alert" className="error">Sunucu durumu yenilenemedi. Son ölçüm gösteriliyor.</p>}
 {!data&&!error&&<p>Sunucu durumu yükleniyor…</p>}
 {data&&<><div className="visitor-metrics" aria-label="Sunucu kaynakları">{[['CPU',data.cpu],['RAM',data.memory],['Disk',data.disk]].map(([label,value])=><div className="visitor-metric" key={String(label)}><span>{label}</span><strong>{value===null?'—':'%'+value}</strong></div>)}</div>
 <p>Boş disk: <strong>{size(data.diskFree)}</strong> / {size(data.diskTotal)} · RAM: {size(data.memoryTotal)}</p>
 <p>Veritabanı: <strong>{data.dbOk?'Çalışıyor':'Kontrol gerekli'}</strong> · {size(data.dbBytes)}</p>
 {data.connection&&<p>Bu panel bağlantısı · <strong>{data.connection.cloudflare?'Cloudflare üzerinden':'Doğrudan sunucu'}</strong> · {data.connection.turkey?'Türkiye algılandı':'Türkiye algılanmadı'} · Yerel Türkiye eşleşmesi {data.connection.localTurkey?'var':'yok'}</p>}
 {data.usage&&<details className="usage-breakdown">
  <summary>Depolama ayrıntıları</summary>
  <dl>{[
    ['Ziyaretçi kaydı',count(data.usage.visitors)],['Giriş kaydı',count(data.usage.entries)],
    ['Günlük kaynak kaydı',count(data.usage.referrals)],['Yönlendirme günlükleri',size(data.usage.logBytes)+' · '+count(data.usage.logFiles)+' dosya'],
    ['Destek kaydı (incelenenler dahil)',count(data.usage.support)],['Gönderim bekleyen kaynak bildirimi',count(data.usage.pending)]
   ].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  <p>Son üç günün ziyaretçi ve giriş ayrıntıları saklanır. Daha eski kayıtlar gruplar halinde günlük özete dönüşür. Site bazındaki kaynak kayıtları yedi gün tutulur. Günlük dosyaları veritabanından ayrı yer kaplar. Bu sayılar beş dakikada bir güncellenir.</p>
 </details>}
 <p>Doğrulanmış tam site yedeği · <strong>{data.backup.verified?date(data.backup.lastBackup):'Henüz doğrulanmadı'}</strong>
 <br/>Ayrı veritabanı yedeği · {date(data.backup.lastDatabaseBackup)}
 <br/>Yerel saklama · Tür başına en fazla {data.backup.retentionDays} günlük yedek</p>
 {data.warnings.length>0&&<ul role="status">{data.warnings.map(w=><li key={w}>{w}</li>)}</ul>}
 <p className="traffic-note">Son ölçüm: {date(data.at)}. Kaynak yüksekliği uygulamayı kendiliğinden kapatmaz. Yedekler bu sunucudadır; disk kaybına karşı ayrı koruma değildir.</p></>}
 </section>;
}
