import {activeEntry} from './components/VisitorTracker';
import {hydrateRoot} from 'react-dom/client';
import App from './App';
function identifyContactOpen(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>('a[href^="/api/profile-contact/"]');
  if (!link || !globalThis.crypto?.randomUUID) return;
  const url = new URL(link.href);
  url.searchParams.set('open', crypto.randomUUID());
  const entry = activeEntry();
  if (/^[a-f0-9-]{36}$/i.test(entry)) url.searchParams.set('entry', entry);
  else url.searchParams.delete('entry');
  link.setAttribute('href', url.pathname + url.search);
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
