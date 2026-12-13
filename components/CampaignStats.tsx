import {useState} from 'react';

type Counts={visitors:number;entries:number;clickers:number;clicks:number;countries:{code:string;visitors:number;clickers:number}[]};
type Day={day:string;partial:boolean;site:Counts;messenger:Counts;meta:null|{kurus:number;conversations:number;updated:number};cost:number|null;ratio:number|null};
export type CampaignReport={startedAt:number;days:Day[]};
const number=(n:number)=>n.toLocaleString('tr-TR');
const rate=(n:number|null)=>n==null?'—':'%'+n.toLocaleString('tr-TR',{maximumFractionDigits:1});
const money=(n:number|null)=>n==null?'—':n.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' TL';
const date=(day:string)=>new Date(day+'T12:00:00Z').toLocaleDateString('tr-TR',{day:'numeric',month:'long',timeZone:'Europe/Istanbul'});
const time=(ts:number)=>new Date(ts).toLocaleString('tr-TR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Istanbul'});
const country=(code:string)=>{
  if(code==='ZZ')return 'Bilinmiyor';
  try{return new Intl.DisplayNames(['tr'],{type:'region'}).of(code)||code}catch{return code}
};

function Spend({item,onSave}:{item:Day;onSave:()=>void}){
 const {meta,day}=item;
 const [price,setPrice]=useState(meta?(meta.kurus/100).toFixed(2).replace('.',','):'');
 const [chats,setChats]=useState(meta?String(meta.conversations):'');
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 return <details className="msg-edit"><summary>{meta?'Meta verilerini düzenle':'Harcama ve konuşma sayısı ekle'}</summary>
  <p>{date(day)} için yalnızca Damla Messenger reklamındaki gerçekleşen değerleri gir. Kaydetmek reklamı veya bütçeyi değiştirmez.</p>
  <form onSubmit={async e=>{
   e.preventDefault();
   const value=price.trim().replace(/\s/g,'');
   if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(value)&&!/^\d+\.\d{1,2}$/.test(value)){
    setNotice('Tutarı 1.249,11 şeklinde gir.');return;
   }
   if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(chats.trim())){setNotice('Konuşma sayısını tam sayı olarak gir.');return}
   const tl=/^\d+\.\d{1,2}$/.test(value)?value:value.replaceAll('.','').replace(',','.');
   setBusy(true);setNotice('');
   try{
    const r=await fetch('/api/casper/manage',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action:'saveMessengerSpend',day,kurus:Math.round(Number(tl)*100),conversations:Number(chats.trim().replaceAll('.',''))})});
    if(!r.ok||!(await r.json()).ok)throw Error();
    setNotice('Kaydedildi.');onSave();
   }catch{setNotice('Kaydedilemedi. Değerleri ve oturumunu kontrol et.')}finally{setBusy(false)}
  }}>
    <label>Harcanan tutar (TL)<input inputMode="decimal" required placeholder="0,00" maxLength={16} value={price} onChange={e=>setPrice(e.target.value)}/></label>
    <label>Başlatılan konuşma<input inputMode="numeric" required placeholder="0" maxLength={12} value={chats} onChange={e=>setChats(e.target.value)}/></label>
    <button type="submit" disabled={busy}>{busy?'Kaydediliyor…':'Kaydet'}</button>
    <span role="status">{notice}</span>
  </form>
 </details>
}

function Countries({row}:{row:Day}){
 const messenger=new Map(row.messenger.countries.map(c=>[c.code,c]));
 const all=new Map(row.site.countries.map(c=>[c.code,c]));
 const codes=[...new Set([...all.keys(),...messenger.keys()])];
 if(!codes.length)return null;
 return <details><summary>Ülkelere göre ziyaretçi ve tıklayanlar</summary>
  <div className="ref-scroll"><table aria-label="Ağ ülkesine göre günlük tekil tarayıcılar">
   <thead><tr><th>Ülke</th><th>Site</th><th>Tıklayan</th><th>Messenger</th><th>Tıklayan</th></tr></thead>
   <tbody>{codes.map(code=><tr key={code}>
    <th scope="row">{country(code)}</th>
    <td data-label="Site">{number(all.get(code)?.visitors||0)}</td>
    <td data-label="Tıklayan">{number(all.get(code)?.clickers||0)}</td>
    <td data-label="Messenger">{number(messenger.get(code)?.visitors||0)}</td>
    <td data-label="Tıklayan">{number(messenger.get(code)?.clickers||0)}</td>
   </tr>)}</tbody>
  </table></div>
  <p>Ülke, her gruptaki ilk girişin ağından yaklaşık olarak belirlenir. VPN ve mobil ağlar sonucu etkileyebilir.</p>
 </details>
}

export default function CampaignStats({report,onSave}:{report:CampaignReport;onSave:()=>void}){
 const [selected,setSelected]=useState('');
 const row=report.days.find(d=>d.day===selected)||report.days[0];
 const m=row?.messenger,s=row?.site;
 return <section className="msg-report" aria-labelledby="msg-title">
  <div className="msg-head"><h3 id="msg-title">Messenger · Damla</h3>
   {report.days.length>1?<select value={row.day} aria-label="Messenger rapor günü" onChange={e=>setSelected(e.target.value)}>
    {report.days.map(d=><option key={d.day} value={d.day}>{date(d.day)}</option>)}
   </select>:row&&<span>{date(row.day)}</span>}
  </div>
  {row?<div key={row.day}>
   <p>{row.partial?'Kısmi gün · ':''}Etiketli bağlantıdan {number(m.entries)} giriş ve {number(m.clicks)} profil tıklaması</p>
   <dl>
    <div><dt>Tekil ziyaretçi</dt><dd>{number(m.visitors)}</dd></div>
    <div><dt>Profil tıklayan</dt><dd>{number(m.clickers)} <small>{rate(m.visitors?100*m.clickers/m.visitors:null)}</small></dd></div>
    <div><dt>Konuşma → site*</dt><dd>{rate(row.ratio)}</dd></div>
    <div><dt>Ziyaretçi maliyeti*</dt><dd>{money(row.cost)}</dd></div>
   </dl>
   <p><b>Site geneli</b> · Girişi eşleşen {number(s.visitors)} ziyaretçiden {number(s.clickers)} tanesi en az bir profile tıkladı ({rate(s.visitors?100*s.clickers/s.visitors:null)}).</p>
   {row.meta&&<p><b>Meta</b> · {money(row.meta.kurus/100)} harcama · {number(row.meta.conversations)} konuşma · Kayıt {time(row.meta.updated)}</p>}
   <Spend key={row.day+'-'+(row.meta?.updated||0)} item={row} onSave={onSave}/>
   <Countries row={row}/>
  </div>:<p>Bu dönemde Messenger ölçümü henüz başlamamıştı.</p>}
  <details><summary>Ölçüm ve bağlantı bilgileri</summary>
   <p>Ölçüm başlangıcı {time(report.startedAt)}. Bu bölümde yalnızca giriş anahtarıyla eşleşen tarayıcılar günlük sayılır. Her tarayıcının aynı gün içindeki profil tıklamaları tek tıklayan sayılır.</p>
   <p className="ref-url">https://freevideochatlive.com/?utm_source=messenger_damla</p>
   <p>* Etiketli ziyaretçi sayısı başlatılan konuşmalara bölünür. Harcama da etiketli ziyaretçilere bölünür. Sayfanın otomatik yanıtını organik ziyaretçiler de alabildiğinden oran %100'ü aşabilir. Sonuçlar tahminidir. Eksik veri veya sıfır payda için çizgi gösterilir.</p>
  </details>
  <p className="msg-note">* Tahmini değerler, girilen günlük Meta verilerini kullanır. Bağlantıyı reklamsız açanlar da sayılabilir.</p>
 </section>
}
