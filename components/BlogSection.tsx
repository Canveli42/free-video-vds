import { blogPosts, findBlogPost } from '../lib/blog';
function blogImage(src: string, sizes: string) {
  return {src, srcSet: [480,800,1200].map(w => `${src.replace('-1200.webp', '-'+w+'.webp')} ${w}w`).join(', '), sizes};
}

type BlogMode = 'hidden' | 'preview' | 'listing' | 'article';

export default function BlogSection({ mode, slug, language = 'ur' }: { mode: BlogMode; slug?: string; language?: 'ur' | 'en' }) {
  if (mode === 'hidden') return null;
  const post = mode === 'article' ? findBlogPost(slug) : undefined;
  const currentLanguage = post?.language || language;
  const english = currentLanguage === 'en';
  const indexUrl = english ? '/blog/en/' : '/blog/';
  const filteredPosts = blogPosts.filter(item => (item.language || 'ur') === currentLanguage);
  const posts = mode === 'preview' ? filteredPosts.slice(0, 3) : filteredPosts;
  const CardHeading = mode === 'listing' ? 'h2' : 'h3';
  const ListingHeading = mode === 'listing' ? 'h1' : 'h2';
  const currentIndex = filteredPosts.findIndex(item => item.slug === post?.slug);
  const related = [...filteredPosts.slice(currentIndex + 1), ...filteredPosts.slice(0, currentIndex)].slice(0, 2);

  return <section className={`blog-section blog-${mode}`} lang={currentLanguage} dir={english ? 'ltr' : 'rtl'} aria-labelledby="blog-heading">
    <nav className="blog-languages" aria-label="Blog language"><a href="/blog/" lang="ur" aria-current={!english ? 'page' : undefined}>اردو</a><a href="/blog/en/" lang="en" aria-current={english ? 'page' : undefined}>English</a></nav>
    {mode === 'article' && post ? <>
      <nav aria-label={english ? 'Breadcrumb' : 'صفحے کا راستہ'}><a className="blog-back" href={indexUrl}>{english ? 'Blog' : 'بلاگ'}</a><span aria-hidden="true"> / </span><span aria-current="page">{post.title}</span></nav>
      <article className="blog-article-content">
        <p className="blog-kicker">{english ? 'Online communication guides' : 'پاکستانی قارئین کے لیے رہنمائی'}</p>
        <h1 id="blog-heading">{post.title}</h1>
        <p className="blog-excerpt">{post.excerpt}</p>
        {post.image && <img className="blog-hero-image" width={1200} height={675} {...blogImage(post.image, '(max-width: 850px) calc(100vw - 58px), 790px')} alt={post.imageAlt || post.title} loading="eager" fetchPriority="high" decoding="async"/>}
        <nav className="blog-sources" aria-label={english ? 'On this page' : 'اس تحریر میں'}><h2>{english ? 'On this page' : 'اس تحریر میں'}</h2><ol>{post.sections.map((section, index) => <li key={section.heading}><a href={`#section-${index + 1}`}>{section.heading}</a></li>)}</ol></nav>
        {post.sections.map((section, index) => <section className="blog-article-section" key={section.heading}>
          <h2 id={`section-${index + 1}`} style={{ scrollMarginTop: '2rem' }}>{section.heading}</h2>
          <p>{section.body}</p>
        </section>)}
        {!!post.sources?.length && <section className="blog-sources" aria-label={english ? 'Sources and further reading' : 'مزید رہنمائی'}><h2>{english ? 'Sources and further reading' : 'مزید رہنمائی'}</h2><ul>{post.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}</ul></section>}
        {!!related.length && <section className="blog-sources"><h2>{english ? 'Related guides' : 'متعلقہ تحریریں'}</h2><ul>{related.map(item => <li key={item.slug}><a href={`/blog/${item.slug}/`}>{item.title}</a></li>)}</ul></section>}
      </article>
    </> : mode === 'article' ? <>
      <h2 id="blog-heading">{english ? 'This article is not available' : 'یہ تحریر دستیاب نہیں'}</h2>
      <a className="blog-back" href={indexUrl}>{english ? 'View all articles' : 'تمام تحریریں دیکھیں'}</a>
    </> : <>
      <div className="blog-heading-row">
        <div><p className="blog-kicker">{english ? 'Online communication guides' : 'پاکستانی قارئین کے لیے'}</p><ListingHeading id="blog-heading">{english ? (mode === 'preview' ? 'Latest guides' : 'English blog') : (mode === 'preview' ? 'بلاگ کی تازہ تحریریں' : 'بلاگ')}</ListingHeading></div>
        {mode === 'preview' && <a className="blog-all-link" href={indexUrl}>{english ? 'View all articles' : 'تمام تحریریں دیکھیں'}</a>}
      </div>
      <div className="blog-list">{posts.map(item => <article className="blog-card" key={item.slug}>
        {item.image && <a href={`/blog/${item.slug}/`} aria-label={item.title}><img className="blog-card-image" width={1200} height={675} {...blogImage(item.image, '(max-width: 600px) calc(100vw - 56px), (max-width: 900px) 44vw, 310px')} alt={item.imageAlt || item.title} loading="lazy" decoding="async"/></a>}
        <CardHeading><a href={`/blog/${item.slug}/`}>{item.title}</a></CardHeading>
        <p>{item.excerpt}</p>
        <a className="blog-read-link" href={`/blog/${item.slug}/`}>{english ? 'Read the guide' : 'مکمل تحریر پڑھیں'} <span aria-hidden="true">{english ? '→' : '←'}</span></a>

      </article>)}</div>
    </>}
  </section>;
}
