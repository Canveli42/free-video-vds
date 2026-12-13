import {useEffect,useState} from 'react';
type VisitCounts={entries:number;returning:number;repeatEntries:number};
type SourceRow=VisitCounts & {source:string;label:string;count:number};
type Detail={key:string;label:string;visitors:number;entries:number;clicks:number};
type Report=VisitCounts & {details?:Detail[];detailStartedAt?:string;rows:SourceRow[];total:number;start:string;end:string;startedAt:string;entriesStartedAt:string};
const formatCount=(count:number)=>count.toLocaleString('tr-TR');
function ReferralDetails({data}:{data:Report}){
 const [filter,setFilter]=useState('');
 const [tag,setTag]=useState('');
 const [copied,setCopied]=useState(false);
 const key=tag.trim().toLowerCase();
 const valid=/^[a-z][a-z0-9_-]{0,39}$/.test(key);
 const url='https://freevideochatlive.com/?utm_source='+key+'&utm_medium=referral';
 const rows=(data.details||[]).filter(r=>r.label.toLowerCase().includes(filter.trim().toLowerCase()));
 if(!data.detailStartedAt)return null;
 return <div style={{margin:'18px 0',minWidth:0}}>
  <h3>Site bazında trafik</h3>
  <p className="traffic-note">Her giriş geldiği siteye yazılır. Aynı tarayıcı her kaynakta günde bir kez sayılır. WhatsApp tıklaması, mesaj gönderildiği anlamına gelmez.</p>
  <input type="search" aria-label="Kaynak ara" placeholder="Site veya kaynak ara" value={filter} onChange={e=>setFilter(e.target.value)} style={{width:'100%',padding:9,marginBottom:8}}/>
  <div style={{overflow:'auto',maxHeight:370}}>
  <table style={{width:'100%',textAlign:'right',fontSize:13,borderSpacing:'6px 10px'}}>
    <thead><tr><th style={{textAlign:'left'}}>Kaynak</th><th>Ziyaretçi</th><th>Giriş</th><th>WhatsApp tıklaması</th></tr></thead>
    <tbody>{rows.map(r=><tr key={r.key}><td style={{textAlign:'left',overflowWrap:'anywhere'}}>{r.label}</td>
      <td>{formatCount(r.visitors)}</td><td>{formatCount(r.entries)}</td><td><strong>{formatCount(r.clicks)}</strong></td></tr>)}</tbody>
  </table></div>
  {!rows.length&&<p>{filter?'Eşleşen kaynak yok.':'Bu aralıkta henüz ayrıntılı kayıt yok.'}</p>}
  <p className="traffic-note">Başlangıç: {new Date(data.detailStartedAt).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})}. Kaynak iletilmezse doğrudan / bilinmeyen görünür. Bir girişle bağlanamayan tıklamalar ayrı gösterilir. En yoğun 500 kaynak listelenir.</p>
  <details><summary>Takip bağlantısı oluştur</summary>
   <p>Her dizin için farklı bir etiket yazıp bağlantıyı o dizinde paylaş. Örneğin erosquares_ig. Kişisel bilgi girme.</p>
   <input aria-label="Kaynak etiketi" placeholder="erosquares_ig" maxLength={40} value={tag} onChange={e=>{setTag(e.target.value);setCopied(false)}}/>
   {valid?<><p style={{overflowWrap:'anywhere'}}>{url}</p><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(url);setCopied(true)}catch{setCopied(false)}}}>{copied?'Kopyalandı':'Bağlantıyı kopyala'}</button></>:<p>Harfle başla. İngilizce harf, rakam, alt çizgi ve tire kullan.</p>}
  </details>
  <h3>Günün ilk kaynağı</h3>
 </div>
}
export default function TrafficSources(){
 const [range,setRange]=useState('today'),[data,setData]=useState<Report|null>(null),[error,setError]=useState('');
 useEffect(()=>{let stopped=false,busy=false;const controller=new AbortController();setData(null);setError('');
 async function refresh(){if(busy||document.visibilityState==='hidden')return;busy=true;try{const r=await fetch('/api/casper/manage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'trafficSources',range}),signal:controller.signal});if(!r.ok)throw Error(r.status===401?'Oturum sona erdi. Yeniden giriş yap.':'Trafik bilgileri alınamadı.');const next=await r.json();if(!stopped){setData(next);setError('')}}catch(e){if(!stopped)setError((e as Error).message)}finally{busy=false}}
 void refresh();const timer=window.setInterval(refresh,30000);document.addEventListener('visibilitychange',refresh);return()=>{stopped=true;controller.abort();clearInterval(timer);document.removeEventListener('visibilitychange',refresh)};
 },[range]);
 const rows=data?[...data.rows,...[{source:'facebook_ads',label:'Facebook reklam',count:0,entries:0,returning:0,repeatEntries:0},{source:'facebook',label:'Facebook organik / etiketsiz',count:0,entries:0,returning:0,repeatEntries:0}].filter(item=>!data.rows.some(row=>row.source===item.source))]:[];
 const entryStartDay=data?new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(data.entriesStartedAt)):'';
 const hasEntryData=!!data&&data.end>=entryStartDay;
 const percent=(count:number)=>data&&data.total>0?Math.round(count/data.total*100):0;
 return <section className="traffic-panel" aria-labelledby="traffic-title"><div className="traffic-heading"><div><h2 id="traffic-title">Ziyaretçiler nereden geliyor?</h2><p>Google, sosyal medya ve diğer trafik kaynakları</p></div><div className="traffic-ranges" aria-label="Tarih aralığı">{[['today','Bugün'],['yesterday','Dün'],['7d','Son 7 gün']].map(([key,label])=><button key={key} type="button" aria-pressed={range===key} onClick={()=>setRange(key)}>{label}</button>)}</div></div>
 {error&&<p role="alert" className="error">{error}</p>}
 {!data&&!error&&<p>Kaynaklar yükleniyor…</p>}
 {data&&<><p className="traffic-total"><strong>{data.total.toLocaleString('tr-TR')}</strong> ziyaretçi-gün <span>{data.start} — {data.end}</span></p>
 {hasEntryData&&<p>Toplam giriş <strong>{formatCount(data.entries)}</strong> · Tekrar gelen tarayıcı <strong>{formatCount(data.returning)}</strong> · Tekrar giriş <strong>{formatCount(data.repeatEntries)}</strong></p>}
 <ReferralDetails data={data}/>
 {!data.rows.length&&<p>Bu tarih aralığında henüz kaynak kaydı yok.</p>}{rows.map(row=><div className="traffic-row" key={row.source}><div><span>{row.label}</span><strong>{row.count.toLocaleString('tr-TR')} <small>%{percent(row.count)}</small></strong></div><div className="traffic-bar"><span style={{width:`${percent(row.count)}%`}}/></div>
 {hasEntryData&&<small>{formatCount(row.entries)} giriş · {formatCount(row.returning)} tekrar gelen tarayıcı · {formatCount(row.repeatEntries)} tekrar giriş</small>}
 </div>)}
 <p className="traffic-note">Tekrar ölçümü {new Date(data.entriesStartedAt).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})} tarihinde başladı. Yalnızca bu andan itibaren ölçülen girişler dahil. Sayfa yenilemeleri ve site içi geçişler giriş sayılmaz. Girişler, tarayıcının o gün ilk kaydedilen kaynağında gösterilir.</p><p className="traffic-note">Ölçüm başlangıcı: {new Date(data.startedAt).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})}. Önceki ziyaretlerin kaynakları geriye dönük hesaplanmaz.</p></>}
 <p className="traffic-note">Ziyaretçi-gün sayısında her tarayıcı Türkiye takvim gününe göre bir kez sayılır. Son 7 gün görünümü günlük sayıları toplar. Kaynak bilgisi bulunmayan girişler “Doğrudan / bilinmeyen” görünür. Facebook reklamları utm_source=facebook ve utm_medium=paid_social gibi reklam etiketleriyle ayrı sayılır. 30 saniyede bir yenilenir.</p></section>
}
