import translations from './india-copy.json' with {type:'json'};
import {supportCopy} from './support-copy.mjs';

// Only the landing page and help support these locales. Blog and city routes
// have their own, smaller set of translations.
const fallbackUi = {
  en:{home:'Home',heading:'Free video chat',share:'Share',guides:'Chat guides'},
  ur:{home:'ہوم',heading:'مفت ویڈیو چیٹ',share:'شیئر کریں',guides:'چیٹ رہنما'}
};

export function regionalCopy(lang) {
  if (!Object.hasOwn(fallbackUi,lang) && !Object.hasOwn(translations,lang)) return undefined;
  if (Object.hasOwn(translations,lang)) return {lang, ...translations[lang]};
  const label=lang==='ur'?'پروفائلز':'Profiles';
  return {lang,ui:fallbackUi[lang],support:{...supportCopy[lang],onlineList:label}};
}

function preferences(header) {
  return header.split(',').slice(0,40).map(item=>{
    const [tag,...params]=item.trim().toLowerCase().split(';');
    const match=params.map(s=>s.match(/^\s*q\s*=\s*(.*)$/)).find(Boolean);
    const value=tag.trim().replaceAll('_','-');
    return {tag:value,lang:value.split('-')[0],q:match?Number(match[1]):1};
  }).filter(p=>Number.isFinite(p.q)&&p.q>=0&&p.q<=1).sort((a,b)=>b.q-a.q);
}

export function indiaHome(country,header='') {
  if (country!=='IN' && country!=='ZZ') return;
  const list=preferences(header);
  const preferred=list.filter(p=>p.q>0);
  // On networks missing from the local database use an explicit India region hint only.
  if (country!=='IN' && !preferred[0]?.tag.endsWith('-in')) return;
  // Many phones send English first. Prefer the highest-ranked supported Indian language.
  const match=preferred.find(p=>(p.lang==='ur' || Object.hasOwn(translations,p.lang)) &&
    !(p.lang==='pa' && /-(arab|pk)(-|$)/.test(p.tag)));
  const lang=match?.lang ||
    (list.some(p=>p.lang==='hi'&&p.q===0)?'en':'hi');
  return regionalCopy(lang);
}
