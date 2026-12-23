import type {CampaignReport} from './CampaignStats';
import {useEffect,useState} from 'react';

type Row={key:string;label:string;visitors:number|null;entries:number;clicks:number|null};
type Report={campaign?:CampaignReport;start:string;end:string;detailStartedAt:string;entriesStartedAt:string;total:number;returning:number;entries:number;repeatEntries:number;clicks:number;rows:Row[]};
const number=(value:number|null)=>value==null?'—':value.toLocaleString('tr-TR');
const dayText=(day:string)=>new Date(day+'T12:00:00Z').toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Istanbul'});
const localDay=(date:string)=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date(date));
const localTime=(date:string)=>new Date(date).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
const normalize=(v:string)=>v.toLocaleLowerCase('tr-TR').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const ranges=[['today','Bugün'],['yesterday','Dün'],['7d','Son 7 gün']];

function TrackingLink(){
 const [tag,setTag]=useState(''),[message,setMessage]=useState('');
 const key=tag.trim().toLowerCase();
 const valid=/^[a-z][a-z0-9_-]{0,39}$/.test(key);
 const url='https://freevideochatlive.com/?utm_source='+key+'&utm_medium=referral';
 return <details className="ref-link"><summary>Takip bağlantısı oluştur</summary>
   <p>Her dizin için farklı bir etiket kullan. Kişisel bilgi yazma.</p>
   <input aria-label="Kaynak etiketi" placeholder="Örn. dizin_01" maxLength={40} value={tag} onChange={e=>{setTag(e.target.value);setMessage('')}}/>
   {valid?<><p className="ref-url">{url}</p>
     <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(url);setMessage('Kopyalandı.')}catch{setMessage('Bağlantıyı yukarıdan seçip kopyalayabilirsin.')}}}>Bağlantıyı kopyala</button>
     <span role="status"> {message}</span></>:<p>İngilizce harfle başla. Rakam, alt çizgi ve tire de kullanabilirsin.</p>}
 </details>
}

function countryName(code:string){
 if(code==='ZZ')return 'Bilinmiyor';
 try{return new Intl.DisplayNames(['tr'],{type:'region'}).of(code)||code}catch{return code}
}
function SiteEngagement({report}:{report:CampaignReport}){
 const [selected,setSelected]=useState('');
 const days=report.days;
 const row=days.find(d=>d.day===selected)??days[0];
 if(!row)return null;
 const visitors=days.reduce((n,d)=>n+d.site.visitors,0);
 const clickers=days.reduce((n,d)=>n+d.site.clickers,0);
 const ratio=visitors?' (%'+(100*clickers/visitors).toLocaleString('tr-TR',{maximumFractionDigits:1})+')':'';
 return <div style={{marginBottom:16}}>
   <p className="ref-info"><strong>En az bir profile tıklayan</strong> · {number(clickers)} / {number(visitors)}{ratio}
     {days.length>1?' · Eşleşen günlük ziyaretçi sayıları toplanır.':' · Girişi eşleşen ziyaretçiler'}</p>
   <details className="ref-notes">
     <summary>Ülkelere göre ziyaretçi ve tıklayanlar</summary>
     {days.length>1&&<div className="ref-controls" style={{marginTop:10}}>
       <select aria-label="Ülke rapor günü" value={row.day} onChange={e=>setSelected(e.target.value)}>
         {days.map(d=><option key={d.day} value={d.day}>{dayText(d.day)}</option>)}
       </select>
     </div>}
     <p>{dayText(row.day)}{row.partial?' · Kısmi gün':''} · {number(row.site.visitors)} ziyaretçi · {number(row.site.clickers)} tıklayan</p>
     {row.site.countries.length>0?<div className="ref-scroll">
       <table aria-label="Ağ ülkesine göre günlük tekil tarayıcılar">
         <thead><tr><th scope="col">Ülke</th><th scope="col">Ziyaretçi</th><th scope="col">Tıklayan</th></tr></thead>
         <tbody>{row.site.countries.map(c=><tr key={c.code}>
           <th scope="row">{countryName(c.code)}</th>
           <td data-label="Ziyaretçi">{number(c.visitors)}</td>
           <td data-label="Tıklayan">{number(c.clickers)}</td>
         </tr>)}</tbody>
       </table></div>:<p>Bu gün için ülke kaydı yok.</p>}
     <p>Ülke, ilk girişteki ağdan tahmin edilir. VPN ve mobil ağlar sonucu etkileyebilir.</p>
   </details>
 </div>
}
export default function TrafficSources(){
 const [range,setRange]=useState('today'),[data,setData]=useState<Report|null>(null),[error,setError]=useState('');
 const [search,setSearch]=useState(''),[sort,setSort]=useState<'visitors'|'entries'|'clicks'>('entries');
 useEffect(()=>{
   let stopped=false,busy=false;
   const controller=new AbortController();
   setData(null);setError('');
   async function refresh(){
     if(busy||document.visibilityState==='hidden')return;
     busy=true;
     try{
       const r=await fetch('/api/casper/manage',{method:'POST',headers:{'Content-Type':'application/json'},
         body:JSON.stringify({action:'trafficSources',view:'unified',range}),signal:controller.signal});
       if(!r.ok)throw Error(r.status===401?'Oturum sona erdi. Yeniden giriş yap.':'Trafik bilgileri alınamadı.');
       const next=await r.json();
       if(!stopped){setData(next);setError('')}
     }catch(e){if(!stopped)setError((e as Error).message)}
     finally{busy=false}
   }
   void refresh();
   const timer=window.setInterval(refresh,30000);
   document.addEventListener('visibilitychange',refresh);
   return()=>{stopped=true;controller.abort();clearInterval(timer);document.removeEventListener('visibilitychange',refresh)};
 },[range]);
 const term=normalize(search.trim());
 const rows=(data?.rows||[]).map(r=>r.key==='messenger'?{...r,label:'Messenger'}:r).filter(r=>normalize(r.label).includes(term))
   .sort((a,b)=>(b[sort]??-1)-(a[sort]??-1)||b.entries-a.entries);
 const dates=data?(data.start===data.end?dayText(data.start):dayText(data.start)+' – '+dayText(data.end)):'';
 const weekly=range==='7d';
 const older=data&&data.start<=localDay(data.detailStartedAt);
 return <section id="trafik" className="traffic-panel ref-report" aria-labelledby="traffic-title">
  <div className="traffic-heading">
   <div><h2 id="traffic-title">Ziyaretçiler nereden geliyor?</h2>
    <p>{dates} · Türkiye saati · 30 saniyede bir yenilenir</p></div>
   <div className="traffic-ranges" role="group" aria-label="Tarih aralığı">{ranges.map(([key,label])=>
    <button key={key} type="button" aria-pressed={range===key} onClick={()=>setRange(key)}>{label}</button>)}</div>
  </div>
  {error&&<p role="alert" className="error">{error}</p>}
  {!data&&!error&&<p>Kaynaklar yükleniyor…</p>}
  {data&&<>
   <div className="ref-totals">
    <div><span>{weekly?'Günlük ziyaretçi toplamı':'Tekil ziyaretçi'}</span><strong>{number(data.total)}</strong></div>
    <div><span>Toplam giriş</span><strong>{number(data.entries)}</strong></div>
    <div><span>Tekrar giriş</span><strong>{number(data.repeatEntries)}</strong><small>{number(data.returning)} {weekly?'tarayıcı-gün':'tarayıcı'}</small></div>
    <div><span>İletişim tıklaması</span><strong>{number(data.clicks)}</strong></div>
   </div>
   {data.campaign&&<SiteEngagement key={range} report={data.campaign}/>}
   <div className="ref-controls">
    <input type="search" aria-label="Kaynak ara" placeholder="Site veya kaynak ara" value={search} onChange={e=>setSearch(e.target.value)}/>
    <select aria-label="Sıralama" value={sort} onChange={e=>setSort(e.target.value as typeof sort)}>
      <option value="entries">En çok giriş</option><option value="visitors">En çok ziyaretçi</option><option value="clicks">En çok tıklama</option>
    </select>
   </div>
   <div className="ref-scroll">
    <table aria-label="Trafik kaynakları">
     <thead><tr><th scope="col">Kaynak</th><th scope="col">Ziyaretçi</th><th scope="col">Giriş</th><th scope="col">Giriş payı</th><th scope="col">Tıklama</th></tr></thead>
     <tbody>{rows.map(row=>{
       const share=data.entries?100*row.entries/data.entries:0;
       return <tr key={row.key}>
        <th scope="row">{row.label}</th>
        <td data-label="Ziyaretçi">{number(row.visitors)}</td>
        <td data-label="Giriş"><b>{number(row.entries)}</b></td>
        <td data-label="Giriş payı"><div className="ref-share"><span aria-hidden="true"><i style={{width:share+'%'}}/></span>
         {share>0&&share<0.1?'%0,1 altı':'%'+share.toLocaleString('tr-TR',{maximumFractionDigits:1})}</div></td>
        <td data-label="Tıklama" className={row.clicks?'ref-clicks':''}>{number(row.clicks)}</td>
       </tr>
     })}</tbody>
    </table>
    {!rows.length&&<p role="status">{term?'Eşleşen kaynak bulunamadı.':'Bu tarih aralığında kayıt yok.'}</p>}
   </div>
   {term&&<p className="ref-info">{rows.length} satır eşleşti. Üstteki toplamlar tüm kaynakları kapsar.</p>}
   {older&&<p className="ref-info">Site ayrıntısı {localTime(data.detailStartedAt)} itibarıyla var. Önceki girişler günün ilk kaynağına göre gruplandı. Kaynağı bilinmeyen eski tıklamalar ayrı satırda.</p>}
   <p className="ref-info">Her tarayıcı günde bir kez, tabloda ise geldiği her kaynakta günde bir kez sayılır. {weekly&&'Günlük sayılar toplanır. '}Tıklama, WhatsApp veya başka bir iletişim bağlantısının açılmasıdır. Mesaj gönderildiğini göstermez.</p>
   <details className="ref-notes"><summary>Sayılar nasıl hesaplanıyor?</summary>
    <p>Sayfayı yenilemek ve sitede gezinmek yeni giriş sayılmaz. Aynı gün ilk girişten sonraki girişler tekrar sayılır. Bir kişi farklı kaynaklardan geldiyse satırlardaki ziyaretçilerin toplamı üstteki sayıdan yüksek olabilir.</p>
    <p>Kaynak bilgisi gelmediğinde “Doğrudan / bilinmeyen” yazar. “Eşleşmeyen tıklama” bir girişle ilişkilendirilemeyen tıklamadır. Çizgi, o bilgiye ulaşılamadığını gösterir.</p>
    <p>Facebook reklamlarını ayırmak için utm_source=facebook ve utm_medium=paid_social kullan. Giriş ölçümü {localTime(data.entriesStartedAt)} tarihinde başladı.</p>
   </details>
  </>}
  <TrackingLink/>
 </section>
}
