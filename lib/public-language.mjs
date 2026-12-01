// Public locale URLs are stable. The root negotiates a browser's preferred language.
export const PUBLIC_LANGS = ['ur','en','tr'];
export const isPublicLang = value => PUBLIC_LANGS.includes(value);
export function detectPublicLanguage(header = '', cookie = '') {
  const saved = /(?:^|;\s*)fv_language=(ur|en|tr)(?:;|$)/.exec(cookie)?.[1];
  if (saved) return saved;
  if (!header) return 'ur'; // Keep the existing Urdu root for headerless requests.
  const ordered = header.split(',').map((part, index) => {
    const [tag, ...params] = part.trim().split(';');
    const weight = params.map(p => /^\s*q\s*=\s*(.+)$/i.exec(p)).find(Boolean);
    const q = weight ? Number(weight[1]) : 1;
    return { lang: tag.toLowerCase().split(/[-_]/)[0], q, index };
  }).filter(x => Number.isFinite(x.q) && x.q > 0 && x.q <= 1).sort((a,b) => b.q-a.q || a.index-b.index);
  return ordered.find(x => isPublicLang(x.lang))?.lang || 'en';
}
export const homePath = lang => '/'+lang+'/';
export const homeCanonical = lang => lang === 'ur' ? '/' : homePath(lang);
export const blogPath = lang => lang === 'ur' ? '/blog/' : '/blog/'+lang+'/';
export const blogPagePath = (lang, page) => blogPath(lang)+(page > 1 ? 'page/'+page+'/' : '');
export const homeCopy = {
  ur: {title:'مفت ویڈیو چیٹ',subtitle:'اشتہارات کے تعاون سے مفت آن لائن گفتگو',seoTitle:'پاکستان میں مفت ویڈیو چیٹ',description:'پاکستان میں اشتہارات کے تعاون سے مفت آن لائن ویڈیو چیٹ۔ پروفائلز دیکھیں اور آن لائن رابطہ کریں۔ کوئی سبسکرپشن یا سروس فیس نہیں۔',intro:'آن لائن پروفائلز دیکھیں اور رابطے کے دستیاب اختیارات استعمال کریں۔ ہماری ویڈیو چیٹ سروس اشتہارات کی آمدنی سے چلتی ہے، اس لیے کوئی سبسکرپشن یا سروس فیس نہیں۔ بیرونی پیغام رسانی کی سروس کی اپنی ضروریات ہو سکتی ہیں۔',country:'ملک',cities:'شہر',topics:'آن لائن گفتگو کے طریقے',guides:'رہنمائی',blog:'بلاگ',all:'تمام پروفائلز',home:'ہوم',more:'مزید صفحات',allArticles:'تمام تحریریں',countryCities:'پاکستان کے شہر',detailed:'تفصیلی رہنمائی',blogTitle:'ویڈیو چیٹ رہنمائی اور روزمرہ ٹپس',blogDesc:'پاکستان میں ویڈیو چیٹ کی آسان اردو رہنمائی: پہلا پیغام، کال کی تیاری، ڈیٹا، پرائیویسی اور دھوکے سے بچاؤ۔',page:'صفحہ',notFound:'یہ صفحہ نہیں ملا',missing:'ممکن ہے یہ صفحہ ہٹا دیا گیا ہو یا پتہ غلط ہو۔ نیچے سے آگے بڑھیں۔',popular:'مقبول صفحات'},
  en: {title:'Free Video Chat',subtitle:'Free online conversation supported by advertising',seoTitle:'Free Video Chat',description:'Browse profiles and explore online contact options. No subscription or service fee on Free Video Chat Live. External messaging services may have their own requirements.',intro:'Browse online profiles and use the available contact options. Our service is supported by advertising, with no subscription or service fee. External messaging services may have their own requirements.',country:'Country',cities:'Cities',topics:'Ways to chat online',guides:'Guides',blog:'Blog',all:'All profiles',home:'Home',more:'More pages',allArticles:'All articles',countryCities:'Cities in Pakistan',detailed:'Detailed guides',blogTitle:'Video Chat and Everyday Technology Guides',blogDesc:'Practical guides for video calls, privacy, mobile data and everyday technology.',page:'Page',notFound:'Page not found',missing:'This page may have moved or the address may be incorrect. Explore the links below.',popular:'Popular pages'},
  tr: {title:'Ücretsiz Görüntülü Sohbet',subtitle:'Reklamlarla desteklenen ücretsiz çevrimiçi sohbet',seoTitle:'Ücretsiz Görüntülü Sohbet',description:'Profilleri inceleyin ve çevrimiçi iletişim seçeneklerini keşfedin. Free Video Chat Live’da abonelik veya hizmet ücreti yoktur. Harici mesajlaşma hizmetlerinin kendi koşulları olabilir.',intro:'Çevrimiçi profilleri inceleyin ve mevcut iletişim seçeneklerini kullanın. Hizmetimiz reklamlarla desteklenir; abonelik veya hizmet ücreti yoktur. Harici mesajlaşma hizmetlerinin kendi koşulları olabilir.',country:'Ülke',cities:'Şehirler',topics:'Çevrimiçi sohbet seçenekleri',guides:'Rehberler',blog:'Blog',all:'Tüm profiller',home:'Ana sayfa',more:'Diğer sayfalar',allArticles:'Tüm yazılar',countryCities:'Pakistan şehirleri',detailed:'Detaylı rehberler',blogTitle:'Görüntülü Sohbet ve Teknoloji Rehberleri',blogDesc:'Görüntülü görüşme, gizlilik, mobil internet ve günlük teknoloji için Türkçe rehberler.',page:'Sayfa',notFound:'Sayfa bulunamadı',missing:'Bu sayfa taşınmış veya adresi yanlış olabilir. Aşağıdaki bağlantılardan devam edebilirsiniz.',popular:'Popüler sayfalar'}
};
export const topicLabels = {
 ur:['بغیر رجسٹریشن','ویڈیو چیٹ','رات کی گفتگو','مفت ویڈیو چیٹ','براؤزر میں','واٹس ایپ','بے ترتیب','کال نمبر','طلبہ','دوستی'],
 en:['Without registration','Video chat','Night chat','Free video chat','In your browser','WhatsApp','Random chat','Call contacts','Students','Friendship'],
 tr:['Kayıt olmadan','Görüntülü sohbet','Gece sohbeti','Ücretsiz görüntülü sohbet','Tarayıcıda','WhatsApp','Rastgele sohbet','Arama bağlantıları','Öğrenciler','Arkadaşlık']
};
export const topicSlugs=['without-registration','ladies','night','free','no-app','whatsapp','random','girls-number','students','friendship'];
export const topicLabel=(lang,slug)=>topicLabels[lang][topicSlugs.indexOf(slug)] || slug;
