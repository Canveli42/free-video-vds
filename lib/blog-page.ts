import {blogPosts,findBlogPost,type BlogPost} from './blog';
import {citiesForPost,intentsForPost,CITY_NAMES,postsForCity,postsForIntent} from './blog-links';

const link=({slug,title}:BlogPost)=>({slug,title});
const summary=({slug,title,excerpt,image,imageAlt}:BlogPost)=>({slug,title,excerpt,image,imageAlt});

// Only this server module needs the complete archive. Hydration gets the
// same article, listing cards or related guide titles that the page displays.
export function blogPageData(mode:'article'|'listing',slug?:string,language:NonNullable<BlogPost['language']>='ur',page=1){
  const post = mode === 'article' ? findBlogPost(slug) : undefined;
  const currentLanguage = post?.language || language;
  const filteredPosts = blogPosts.filter(item => (item.language || 'ur') === currentLanguage);
  const pageSize = 20;
  const pageCount = Math.max(1, Math.ceil(filteredPosts.length / pageSize));
  const currentPage = Math.min(Math.max(1, page), pageCount);
  const posts = mode === 'listing' ? filteredPosts.slice((currentPage-1)*pageSize,currentPage*pageSize).map(summary) : [];
  const currentIndex = filteredPosts.findIndex(item => item.slug === post?.slug);
  const curatedRelated = (post?.relatedSlugs || []).map(findBlogPost).filter((item): item is NonNullable<typeof item> => !!item && (item.language || 'ur') === currentLanguage && item.slug !== post?.slug);
  const related = curatedRelated.length ? curatedRelated : [...filteredPosts.slice(currentIndex + 1), ...filteredPosts.slice(0, currentIndex)].slice(0, 2);
  const citySlugs = post && currentLanguage === 'ur' ? citiesForPost(post.slug) : [];
  const intentTitles = post && currentLanguage === 'ur' ? intentsForPost(post.slug) : [];
  const cityNames = Object.fromEntries(citySlugs.map(city=>[city,CITY_NAMES[city] || city]));
  return {mode,post,currentLanguage,pageCount,currentPage,posts,related:post?related.map(link):[],citySlugs,cityNames,intentTitles};
}

export function preparePage(props:any){
  const {page,slug,language,blogPage,lang}=props;
  if(page==='blog'||page==='article'){
    return {...props,blog:blogPageData(page==='article'?'article':'listing',slug,language,blogPage)};
  }
  if(page==='region'||page==='intent'){
    const posts=page==='region'?postsForCity(props.city.slug):postsForIntent(props.copy.h1);
    return {...props,guides:posts.filter(post=>(post.language||'ur')===lang).map(link)};
  }
  return props;
}
