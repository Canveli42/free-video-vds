import { cities, cityName } from '../lib/regions.mjs';
import { homeCopy, blogPath, topicSlugs, topicLabel } from '../lib/public-language.mjs';
export default function HomeIntro({language='ur'}:{language?:'ur'|'en'|'tr'}) {
 const t=homeCopy[language];
 return <section className="home-intro" lang={language} dir={language==='ur'?'rtl':'ltr'}>
  <h2>{language==='ur'?t.seoTitle:t.title}</h2><p>{t.intro}</p>
  <h3>{t.country}</h3><ul className="intro-links"><li><a href={`/${language}/video-chat/pk/`}>{language==='ur'?'پاکستان':'Pakistan'}</a></li></ul>
  <h3>{t.cities}</h3><ul className="intro-links">{cities.map(city=><li key={city.slug}><a href={`/${language}/bolge/${city.slug}/`}>{cityName(city,language)}</a></li>)}</ul>
  <h3>{t.topics}</h3><ul className="intro-links">{topicSlugs.map(slug=><li key={slug}><a href={`/${language}/video-chat/${slug}/`}>{topicLabel(language,slug)}</a></li>)}</ul>
  <h3>{t.guides}</h3><ul className="intro-links"><li><a href={blogPath(language)}>{t.blog}</a></li></ul>
 </section>;
}
