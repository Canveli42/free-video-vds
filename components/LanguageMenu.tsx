import { PUBLIC_LANGS } from '../lib/public-language.mjs';
import { siteUi, type LanguageId } from '../lib/translations';
const labels: Record<string,string> = {ur:'اردو',en:'English',tr:'Türkçe'};
export default function LanguageMenu({language, pathFor}: {language: LanguageId; pathFor:(lang:string)=>string}) {
  return <nav className="public-language-menu" dir="ltr" aria-label={siteUi[language].language}>
    {PUBLIC_LANGS.map(lang => <a key={lang} href={pathFor(lang)} hrefLang={lang} lang={lang} aria-current={lang===language?'page':undefined} onClick={()=>{document.cookie='fv_language='+lang+'; Path=/; Max-Age=31536000; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');}}>{labels[lang]}</a>)}
  </nav>;
}
