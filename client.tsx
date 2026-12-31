import {activeEntry} from './components/VisitorTracker';
import {contactQuery} from './lib/visitor-preference.mjs';
import {hydrateRoot} from 'react-dom/client';
import App from './App';
function identifyContactOpen(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>('a[href^="/api/profile-contact/"]');
  if (!link) return;
  const url = new URL(link.href);
  link.setAttribute('href', url.pathname + contactQuery(window, activeEntry()));
}
document.addEventListener('click', identifyContactOpen, true);
document.addEventListener('auxclick', event => {
  if (event.button === 1) identifyContactOpen(event);
}, true);

export function hydrate(BlogSection?:typeof import('./components/BlogSection').default){
  const props=JSON.parse(document.getElementById('initial-data')!.textContent!);
  const blogContent=BlogSection && props.blog ? <BlogSection {...props.blog}/> : null;
  hydrateRoot(document.getElementById('app')!,<App {...props} blogContent={blogContent}/>);
}
