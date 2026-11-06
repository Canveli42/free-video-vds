import Gallery from './components/Gallery';
import Admin from './components/Admin';
import Login from './components/Login';
import VisitorTracker from './components/VisitorTracker';
export default function App({page,initial,challenge,slug,language='ur'}:any){
 if(page==='admin') return <Admin initial={initial}/>;
 if(page==='login') return <Login unavailable={false} challenge={challenge}/>;
 return <><Gallery initial={initial} initialError={false} blogMode={page==='article'?'article':page==='blog'?'listing':'hidden'} blogSlug={slug} blogLanguage={language}/><VisitorTracker/></>;
}
