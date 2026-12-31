import { blogPosts } from './blog';
import { cityBySlug } from './regions.mjs';

// Şehir → o şehre uygun yazılar
const CITY_POSTS: Record<string, string[]> = {
  karachi: ['karachi-mein-video-chat-guide', 'kamzoor-internet-par-video-call'],
  lahore: ['lahore-mein-video-chat-guide', 'video-chat-mein-pehla-message'],
  islamabad: ['islamabad-mein-video-chat-guide', 'video-chat-mein-privacy'],
  rawalpindi: ['islamabad-mein-video-chat-guide', 'kamzoor-internet-par-video-call'],
  faisalabad: ['video-chat-kaise-karein', 'video-chat-ke-liye-data-bachana'],
  peshawar: ['video-chat-mein-scam-se-bachna', 'video-chat-mein-pehla-message'],
  multan: ['video-chat-mein-acchi-roshni', 'video-chat-kaise-karein'],
  gujranwala: ['video-chat-se-pehle-profile-kaise-chunein', 'video-chat-ke-liye-data-bachana'],
  hyderabad: ['kamzoor-internet-par-video-call', 'video-chat-kaise-karein'],
  quetta: ['video-chat-kaise-karein', 'video-chat-mein-privacy'],
  sialkot: ['video-chat-mein-baat-khatam-hone-par', 'raat-ki-video-chat'],
  bahawalpur: ['students-ke-liye-video-chat', 'video-chat-mein-acchi-roshni'],
  sargodha: ['video-chat-kaise-karein', 'video-chat-ke-liye-data-bachana'],
  gujrat: ['video-chat-mein-awaz-saaf-kaise-karein', 'video-chat-kaise-karein'],
  sheikhupura: ['video-chat-kaise-karein', 'kamzoor-internet-par-video-call'],
  jhang: ['video-chat-mein-pehla-message', 'video-chat-kaise-karein'],
  'rahim-yar-khan': ['video-chat-mein-acchi-roshni', 'raat-ki-video-chat'],
  sukkur: ['video-chat-kaise-karein', 'video-chat-ke-liye-data-bachana'],
  mardan: ['video-chat-mein-pehla-message', 'video-chat-mein-baat-khatam-hone-par'],
  abbottabad: ['kamzoor-internet-par-video-call', 'video-chat-kaise-karein'],
  sahiwal: ['video-chat-kaise-karein', 'video-chat-mein-pehla-message'],
  okara: ['video-chat-kaise-karein', 'video-chat-mein-awaz-saaf-kaise-karein'],
  kasur: ['video-chat-kaise-karein', 'video-chat-se-pehle-profile-kaise-chunein'],
  chiniot: ['video-chat-mein-awaz-saaf-kaise-karein', 'video-chat-kaise-karein'],
  dhaka: ['video-chat-kaise-karein', 'raat-ki-video-chat'],
  chittagong: ['video-chat-kaise-karein', 'video-chat-mein-awaz-saaf-kaise-karein'],
  sylhet: ['raat-ki-video-chat', 'video-chat-kaise-karein'],
  khulna: ['video-chat-kaise-karein', 'video-chat-ke-liye-data-bachana'],
  rajshahi: ['students-ke-liye-video-chat', 'video-chat-kaise-karein'],
  mumbai: ['video-chat-kaise-karein', 'video-chat-mein-privacy'],
  delhi: ['video-chat-kaise-karein', 'video-chat-mein-pehla-message'],
  bangalore: ['video-chat-kaise-karein', 'video-chat-mein-baat-khatam-hone-par'],
  kolkata: ['video-chat-kaise-karein', 'video-chat-mein-acchi-roshni'],
  lucknow: ['video-chat-mein-pehla-message', 'video-chat-kaise-karein']
};

// Niyet sayfası başlığı → o niyete uygun yazılar
const INTENT_POSTS: Record<string, string[]> = {
  'بغیر رجسٹریشن ویڈیو چیٹ': ['video-chat-kaise-karein', 'video-chat-mein-privacy'],
  'لڑکیوں سے ویڈیو چیٹ': ['ladkiyon-se-online-baat-kaise-karein', 'video-chat-mein-pehla-message'],
  'رات کی ویڈیو چیٹ': ['raat-ki-video-chat', 'video-chat-mein-baat-khatam-hone-par'],
  'مفت ویڈیو چیٹ': ['video-chat-kaise-karein', 'video-chat-mein-scam-se-bachna'],
  'بغیر ایپ ویڈیو چیٹ': ['video-chat-kaise-karein', 'video-chat-ke-liye-data-bachana'],
  'واٹس ایپ پر ویڈیو چیٹ': ['whatsapp-par-video-call-kaise-karein', 'video-chat-mein-awaz-saaf-kaise-karein'],
  'بے ترتیب ویڈیو چیٹ': ['video-chat-se-pehle-profile-kaise-chunein', 'video-chat-mein-naye-log-kaise-milein'],
  'لڑکیوں کے ویڈیو کال نمبر': ['ladkiyon-se-online-baat-kaise-karein', 'video-chat-mein-scam-se-bachna'],
  'طلبہ کے لیے ویڈیو چیٹ': ['students-ke-liye-video-chat', 'video-chat-ke-liye-data-bachana'],
  'دوستی کے لیے ویڈیو چیٹ': ['video-chat-mein-naye-log-kaise-milein', 'video-chat-mein-pehla-message']
};

const bySlug = (slug: string) => blogPosts.find(post => post.slug === slug);

export function postsForCity(slug: string) {
  return (CITY_POSTS[slug] || []).map(bySlug).filter((post): post is NonNullable<typeof post> => !!post);
}

export function postsForIntent(title: string) {
  return (INTENT_POSTS[title] || []).map(bySlug).filter((post): post is NonNullable<typeof post> => !!post);
}

export function citiesForPost(slug: string) {
  return Object.entries(CITY_POSTS)
    .filter(([, posts]) => posts.includes(slug))
    .map(([city]) => city)
    .filter(cityBySlug)
    .slice(0, 4);
}

export function intentsForPost(slug: string) {
  return Object.entries(INTENT_POSTS)
    .filter(([, posts]) => posts.includes(slug))
    .map(([intent]) => intent)
    .slice(0, 2);
}

export const CITY_NAMES: Record<string, string> = {
  karachi: 'کراچی', lahore: 'لاہور', islamabad: 'اسلام آباد', rawalpindi: 'راولپنڈی',
  faisalabad: 'فیصل آباد', peshawar: 'پشاور', multan: 'ملتان', gujranwala: 'گوجرانوالہ',
  hyderabad: 'حیدرآباد', quetta: 'کوئٹہ', sialkot: 'سیالکوٹ', bahawalpur: 'بہاولپور',
  sargodha: 'سرگودھا', gujrat: 'گجرات', sheikhupura: 'شیخوپورہ', jhang: 'جھنگ',
  'rahim-yar-khan': 'رحیم یار خان', sukkur: 'سکھر', mardan: 'مردان', abbottabad: 'ایبٹ آباد',
  sahiwal: 'ساہیوال', okara: 'اوکاڑہ', kasur: 'قصور', chiniot: 'چنیوٹ',
  dhaka: 'ڈھاکہ', chittagong: 'چٹاگانگ', sylhet: 'سلہٹ', khulna: 'کھلنا', rajshahi: 'راجشاہی',
  mumbai: 'ممبئی', delhi: 'دہلی', bangalore: 'بنگلورو', kolkata: 'کولکاتا', lucknow: 'لکھنؤ'
};
