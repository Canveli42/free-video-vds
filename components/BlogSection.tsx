import { blogPosts, findBlogPost } from '../lib/blog';
import { blogPath, blogPagePath } from '../lib/public-language.mjs';
import { citiesForPost, intentsForPost, CITY_NAMES } from '../lib/blog-links';

function blogImage(src: string, sizes: string) {
  return {src, srcSet: [480,800,1200].map(w => `${src.replace('-1200.webp', '-'+w+'.webp')} ${w}w`).join(', '), sizes};
}

type BlogMode = 'hidden' | 'preview' | 'listing' | 'article';

export default function BlogSection({ mode, slug, language = 'ur', page = 1 }: { mode: BlogMode; slug?: string; language?: 'ur' | 'en' | 'tr' | 'bn'; page?: number }) {
  if (mode === 'hidden') return null;
  const post = mode === 'article' ? findBlogPost(slug) : undefined;
  const currentLanguage = post?.language || language;
  const indexUrl = blogPath(currentLanguage);
  const labels = {
    en: {name:'English', title:'English blog', latest:'Latest guides', blog:'Blog', kicker:'Practical guides for everyday life', contents:'On this page', sources:'Sources and further reading', related:'Related guides', missing:'This article is not available', all:'View all articles', read:'Read the guide', breadcrumb:'Breadcrumb', cities:'City pages', intents:'Topic pages'},
    ur: {name:'اردو', title:'بلاگ', latest:'بلاگ کی تازہ تحریریں', blog:'بلاگ', kicker:'پاکستانی قارئین کے لیے رہنمائی', contents:'اس تحریر میں', sources:'مزید رہنمائی', related:'متعلقہ تحریریں', missing:'یہ تحریر دستیاب نہیں', all:'تمام تحریریں دیکھیں', read:'مکمل تحریر پڑھیں', breadcrumb:'صفحے کا راستہ', cities:'شہر کے صفحات', intents:'موضوع کے صفحات'},
    tr: {name:'Türkçe', title:'Türkçe blog', latest:'Son rehberler', blog:'Blog', kicker:'Günlük yaşam ve teknoloji rehberleri', contents:'Bu yazıda', sources:'Kaynaklar ve ek bilgiler', related:'İlgili rehberler', missing:'Bu yazı bulunamadı', all:'Tüm yazıları gör', read:'Rehberi oku', breadcrumb:'Sayfa yolu', cities:'Şehir sayfaları', intents:'Konu sayfaları'},
    bn: {name:'বাংলা', title:'বাংলা ব্লগ', latest:'নতুন নির্দেশিকা', blog:'ব্লগ', kicker:'দৈনন্দিন জীবন ও প্রযুক্তির নির্দেশিকা', contents:'এই লেখায়', sources:'তথ্যসূত্র ও আরও পড়ুন', related:'সম্পর্কিত নির্দেশিকা', missing:'এই লেখাটি পাওয়া যায়নি', all:'সব লেখা দেখুন', read:'লেখাটি পড়ুন', breadcrumb:'পাতার পথ', cities:'শহরের পাতা', intents:'বিষয় পাতা'},
  };
  const t = labels[currentLanguage];
  const rtl = currentLanguage === 'ur';
  const filteredPosts = blogPosts.filter(item => (item.language || 'ur') === currentLanguage);
  const pageSize = 20;
  const pageCount = Math.max(1, Math.ceil(filteredPosts.length / pageSize));
  const currentPage = Math.min(Math.max(1, page), pageCount);
  const posts = mode === 'preview' ? filteredPosts.slice(0, 3) : filteredPosts.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const CardHeading = mode === 'listing' ? 'h2' : 'h3';
  const ListingHeading = mode === 'listing' ? 'h1' : 'h2';
  const currentIndex = filteredPosts.findIndex(item => item.slug === post?.slug);
  const curatedRelated = (post?.relatedSlugs || []).map(findBlogPost).filter((item): item is NonNullable<typeof item> => !!item && (item.language || 'ur') === currentLanguage && item.slug !== post?.slug);
  const related = curatedRelated.length ? curatedRelated : [...filteredPosts.slice(currentIndex + 1), ...filteredPosts.slice(0, currentIndex)].slice(0, 2);
  const citySlugs = post && currentLanguage === 'ur' ? citiesForPost(post.slug) : [];
  const intentTitles = post && currentLanguage === 'ur' ? intentsForPost(post.slug) : [];
  const intentSlug = (title: string) => ({
    'بغیر رجسٹریشن ویڈیو چیٹ': 'without-registration', 'لڑکیوں سے ویڈیو چیٹ': 'ladies',
    'رات کی ویڈیو چیٹ': 'night', 'مفت ویڈیو چیٹ': 'free', 'بغیر ایپ ویڈیو چیٹ': 'no-app',
    'واٹس ایپ پر ویڈیو چیٹ': 'whatsapp', 'بے ترتیب ویڈیو چیٹ': 'random',
    'لڑکیوں کے ویڈیو کال نمبر': 'girls-number', 'طلبہ کے لیے ویڈیو چیٹ': 'students',
    'دوستی کے لیے ویڈیو چیٹ': 'friendship'
  } as Record<string, string>)[title];

  return <section className={`blog-section blog-${mode}`} lang={currentLanguage} dir={rtl ? 'rtl' : 'ltr'} aria-labelledby="blog-heading">
    {mode === 'article' && post ? <div className="blog-article">
      <nav aria-label={t.breadcrumb}><a className="blog-back" href={indexUrl}>{t.blog}</a><span aria-hidden="true"> / </span><span aria-current="page">{post.title}</span></nav>
      <article className="blog-article-content">
        <p className="blog-kicker">{t.kicker}</p>
        <h1 id="blog-heading">{post.title}</h1>
        <p className="blog-excerpt">{post.excerpt}</p>
        {post.publishedAt && <p className="blog-published"><time dateTime={post.publishedAt}>{new Intl.DateTimeFormat(({tr:"tr-TR",en:"en-GB",ur:"ur-PK",bn:"bn-BD"})[currentLanguage],{dateStyle:"long",timeZone:"UTC"}).format(new Date(post.publishedAt+"T00:00:00Z"))}</time></p>}
        {post.image && <img className="blog-hero-image" width={1200} height={675} {...blogImage(post.image, '(max-width: 850px) calc(100vw - 58px), 790px')} alt={post.imageAlt || post.title} loading="eager" fetchPriority="high" decoding="async"/>}
        <nav className="blog-sources" aria-label={t.contents}><h2>{t.contents}</h2><ol>{post.sections.map((section, index) => <li key={section.heading}><a href={`#section-${index + 1}`}>{section.heading}</a></li>)}</ol></nav>
        {post.sections.map((section, index) => <section className="blog-article-section" key={section.heading}>
          <h2 id={`section-${index + 1}`} style={{ scrollMarginTop: '2rem' }}>{section.heading}</h2>
          {section.body.split(/\n\n+/).map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
          {section.illustration && <figure className="blog-inline-figure">
            <img src={section.illustration.src} alt={section.illustration.alt} width={section.illustration.width} height={section.illustration.height} loading="lazy" decoding="async"/>
            <figcaption>{section.illustration.caption}</figcaption>
          </figure>}
        </section>)}
        {!!post.sources?.length && <section className="blog-sources" aria-label={t.sources}><h2>{t.sources}</h2><ul>{post.sources.map(source => <li key={source.url}><a href={source.url}>{source.label}</a></li>)}</ul></section>}
        {!!citySlugs.length && <section className="blog-sources"><h2>{t.cities}</h2><ul>{citySlugs.map(city => <li key={city}><a href={`/ur/bolge/${city}/`}>{CITY_NAMES[city] || city}</a></li>)}</ul></section>}
        {!!intentTitles.length && <section className="blog-sources"><h2>{t.intents}</h2><ul>{intentTitles.map(title => { const s = intentSlug(title); return s ? <li key={title}><a href={`/ur/video-chat/${s}/`}>{title}</a></li> : null; })}</ul></section>}
        {!!related.length && <section className="blog-sources"><h2>{t.related}</h2><ul>{related.map(item => <li key={item.slug}><a href={`/blog/${item.slug}/`}>{item.title}</a></li>)}</ul></section>}
      </article>
    </div> : mode === 'article' ? <>
      <h2 id="blog-heading">{t.missing}</h2>
      <a className="blog-back" href={indexUrl}>{t.all}</a>
    </> : <>
      <div className="blog-heading-row">
        <div><p className="blog-kicker">{t.kicker}</p><ListingHeading id="blog-heading">{t.blog}</ListingHeading></div>
        {mode === 'preview' && <a className="blog-all-link" href={indexUrl}>{t.all}</a>}
      </div>
      <div className="blog-list">{posts.length === 0 && <p className="blog-excerpt">{({ur:'نئی تحریریں جلد یہاں شائع کی جائیں گی۔',en:'New articles will appear here soon.',tr:'Yeni yazılar yakında burada yayınlanacak.',bn:'নতুন লেখা শীঘ্রই প্রকাশিত হবে।'})[currentLanguage]}</p>}{posts.map(item => <article className="blog-card" key={item.slug}>
        {item.image && <a href={`/blog/${item.slug}/`} aria-label={item.title}><img className="blog-card-image" width={1200} height={675} {...blogImage(item.image, '(max-width: 600px) calc(100vw - 56px), (max-width: 900px) 44vw, 310px')} alt={item.imageAlt || item.title} loading="lazy" decoding="async"/></a>}
        <CardHeading><a href={`/blog/${item.slug}/`}>{item.title}</a></CardHeading>
        <p>{item.excerpt}</p>
        <a className="blog-read-link" href={`/blog/${item.slug}/`}>{t.read} <span aria-hidden="true">{rtl ? '←' : '→'}</span></a>
      </article>)}</div>
      {mode === 'listing' && pageCount > 1 && <nav className="blog-pagination" aria-label={t.blog}>{currentPage > 1 ? <a rel="prev" href={blogPagePath(currentLanguage,currentPage-1)}>{({ur:'← پچھلے مضامین',en:'← Previous articles',tr:'← Önceki yazılar',bn:'← আগের লেখা'})[currentLanguage]}</a> : <span/>}<span dir="ltr">{currentPage} / {pageCount}</span>{currentPage < pageCount ? <a rel="next" href={blogPagePath(currentLanguage,currentPage+1)}>{({ur:'اگلے مضامین →',en:'Next articles →',tr:'Sonraki yazılar →',bn:'পরের লেখা →'})[currentLanguage]}</a> : <span/>}</nav>}
    </>}
  </section>;
}
