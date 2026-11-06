import {renderToString} from 'react-dom/server';
import App from './App';
export {blogPosts,findBlogPost} from './lib/blog';
export {profileDestination} from './lib/profile-link';
export function render(props:any){return renderToString(<App {...props}/>)}
