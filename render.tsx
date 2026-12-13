import {renderToString} from 'react-dom/server';
import App from './App';
import Admin from './components/Admin';
import BlogSection from './components/BlogSection';
import {preparePage} from './lib/blog-page';
export {preparePage};
export {blogPosts,findBlogPost} from './lib/blog';
export {profileDestination} from './lib/profile-link';
export function render(input:any){
  if(input.page==='admin')return renderToString(<Admin initial={input.initial}/>);
  const props=input.blog||input.guides?input:preparePage(input);
  const blogContent=props.blog?<BlogSection {...props.blog}/>:null;
  return renderToString(<App {...props} blogContent={blogContent}/>);
}
