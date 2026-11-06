import Gallery from './components/Gallery';
import Admin from './components/Admin';
import Login from './components/Login';
import VisitorTracker from './components/VisitorTracker';
export default function App({page,initial,challenge,slug,language='en'}:any){
 if(page==='admin') return <Admin initial={initial}/>;
 if(page==='login') return <Login unavailable={false} challenge={challenge}/>;
 return <><Gallery initial={initial} initialError={false} blogMode={page==='article'?'article':page==='blog'?'listing':'preview'} blogSlug={slug} blogLanguage={language}/><VisitorTracker/></>;
}
