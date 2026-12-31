// Shared by the panel and renderer. Match by phone across WhatsApp link types.
// Keep the actual destination untouched.
const hosts=new Set(['wa.me','www.wa.me','whatsapp.com','www.whatsapp.com','api.whatsapp.com','web.whatsapp.com']);
function phoneKey(raw) {
  if(!/^[+\d\s().-]+$/.test(raw)) return '';
  let n=raw.replace(/\D/g,'');
  if(n.startsWith('00')) n=n.slice(2);
  else if(!raw.trim().startsWith('+') && /^0?5\d{9}$/.test(n)) n='90'+n.slice(-10);
  n=n.replace(/^900(5\d{9})$/,'90$1');
  return /^\d{8,15}$/.test(n)?'wa:'+n:'';
}
export function targetKey(value) {
  const raw=String(value||'').trim();
  if(!raw) return '';
  if(/^[+\d\s().-]+$/.test(raw))return phoneKey(raw);
  let u;
  try{u=new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(raw)?raw:'https://'+raw)}
  catch{return ''}
  if(!['http:','https:'].includes(u.protocol)||u.username||u.password||!u.hostname.includes('.')) return '';
  if(hosts.has(u.hostname)) {
    const n=u.hostname.endsWith('wa.me')?u.pathname.split('/')[1]:u.searchParams.get('phone');
    if(n && phoneKey(n))return phoneKey(n);
  }
  return 'url:'+u.href;
}
export function partitionCards(rows) {
  const seen=new Set(), keep=new Set(), excluded={};
  const priority=rows.filter(p=>p.visible!==false).sort((a,b)=>
    Number(!!b.manual)-Number(!!a.manual) ||
    (a.manual?Number(a.order||0)-Number(b.order||0):0) ||
    String(a._id).localeCompare(String(b._id),'en',{numeric:true}));
  for(const p of priority){
    const target=targetKey(p.link);
    if(!p.photo){excluded[p._id]='Uygun fotoğraf bekliyor';continue}
    if(!target){excluded[p._id]='Geçerli bağlantı bekliyor';continue}
    if(seen.has(target)){excluded[p._id]='Aynı hedefte başka kart yayında';continue}
    seen.add(target); keep.add(p._id);
  }
  return {cards:rows.filter(p=>keep.has(p._id)),excluded};
}

// Within a click tie, rotate the shared order every 5 minutes. No bias from
// mixing import ranks with creation timestamps. All visitors see the same order.
export function rankCards(rows,counts,now=Date.now()) {
  const byId=[...rows].sort((a,b)=>a._id.localeCompare(b._id,'en'));
  const groups=new Map();
  for(const row of byId){
    const n=Number(counts.get(row._id)||0);
    if(!groups.has(n)) groups.set(n,[]);
    groups.get(n).push(row);
  }
  return [...groups.keys()].sort((a,b)=>a-b).flatMap(n=>{
    const group=groups.get(n), start=Math.floor(now/300000)%group.length;
    return group.slice(start).concat(group.slice(0,start));
  });
}
