import Gallery from './components/Gallery';
import Login from './components/Login';
import VisitorTracker from './components/VisitorTracker';
import ProfilePage from './components/ProfilePage';
import RegionPage from './components/RegionPage';
import CountryPage from './components/CountryPage';
import IntentPage from './components/IntentPage';
import MetaPixelConsent from './components/MetaPixelConsent';
import SiteSupport from './components/SiteSupport';

export default function App({ page, initial, challenge, slug, language = 'ur', profile, city, country, cities, profiles, siblings, copy, lang, guides, blogContent, intent, reportedProfile, renderedAt, india }: any) {
  if (page === 'login') return <Login unavailable={false} challenge={challenge} />;
  if (page === 'support') return <SiteSupport language={language} reportedProfile={reportedProfile} india={india} />;
  if (page === 'profile') return <><ProfilePage profile={profile} city={city} lang={lang || 'ur'} settings={initial?.settings} /><VisitorTracker /></>;
  if (page === 'region') return <><RegionPage guides={guides} copy={copy} city={city} profiles={profiles} siblings={siblings} lang={lang || 'ur'} /><VisitorTracker /></>;
  if (page === 'country') return <><CountryPage copy={copy} country={country} cities={cities} profiles={profiles} lang={lang || 'ur'} /><VisitorTracker /></>;
  if (page === 'intent') return <><IntentPage guides={guides} intent={intent} copy={copy} profiles={profiles} lang={lang || 'ur'} /><VisitorTracker /></>;
  return (
    <>
      <Gallery
        initial={initial}
        initialError={false}
        blogMode={page === 'article' ? 'article' : page === 'blog' ? 'listing' : 'hidden'}
        blogContent={blogContent}
        blogLanguage={india && !['ur','en'].includes(language) ? 'en' : language}
        india={india}
        renderedAt={renderedAt}
      />
      {page === 'home' && <MetaPixelConsent language={language} localized={india?.consent} />}
      <VisitorTracker />
    </>
  );
}
