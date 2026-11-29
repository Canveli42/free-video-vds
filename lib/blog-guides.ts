import sound from './urdu-guides/sound.json';
import camera from './urdu-guides/camera.json';
import network from './urdu-guides/network.json';
import privacy from './urdu-guides/privacy.json';
import family from './urdu-guides/family.json';
import learning from './urdu-guides/learning.json';
import meeting from './urdu-guides/meeting.json';
import sharing from './urdu-guides/sharing.json';
import access from './urdu-guides/access.json';
import language from './urdu-guides/language.json';
import type { BlogPost } from './blog';
import { newBlogPosts } from './blog-new';

type GuideGroup = { posts: BlogPost[]; image: string; alt: string; diagnosis: string; steps: string; fallback: string };
const groups: GuideGroup[] = [
  {posts:sound,image:'/blog-assets/freevideo-call-1200.webp',alt:'فون پر صاف ویڈیو کال کی تیاری',diagnosis:'مائیک، ہیڈفون اور دوسرے audio output کو الگ الگ جانچیں؛ ایک وقت میں ایک آلہ فعال رکھیں۔',steps:'پہلے مختصر voice recording سنیں، پھر ہیڈفون کے ساتھ ایک test call کریں، اور آخر میں ایک ہی sound output منتخب کریں۔',fallback:'اگر آواز صرف ایک شخص کے ساتھ خراب ہو تو دونوں طرف کی device setting چیک کریں؛ مسئلہ لازماً آپ کے فون میں نہیں ہوتا۔'},
  {posts:camera,image:'/blog-assets/freevideo-call-1200.webp',alt:'قدرتی روشنی میں ویڈیو کال کا کیمرہ فریم',diagnosis:'لینز، روشنی، camera permission اور فون کی جگہ کو الگ الگ دیکھیں، کیونکہ دھندلی تصویر کی وجہ ہمیشہ نیٹ ورک نہیں ہوتی۔',steps:'لینز صاف کریں، روشنی چہرے کے سامنے رکھیں، فون کو سہارا دیں اور preview میں فریم کا جائزہ لیں۔',fallback:'اگر تصویر صرف براؤزر میں سیاہ ہو تو دوسری camera app بند کرکے site permission دوبارہ دیکھیں۔'},
  {posts:network,image:'/blog-assets/freevideo-wifi-1200.webp',alt:'گھر کے وائی فائی اور آن لائن کال کی جانچ',diagnosis:'صرف download کی رفتار نہیں؛ جگہ، upload، گھر کے دوسرے downloads اور شام کے وقت کا فرق بھی نوٹ کریں۔',steps:'روٹر کے قریب test کریں، بڑی downloads روکیں، ایک دوسرے نیٹ ورک پر مختصر کال آزمائیں اور تبدیلیوں کا تقابل کریں۔',fallback:'اگر کئی devices ایک ساتھ متاثر ہوں تو مسئلہ پورے گھر یا provider کا ہوسکتا ہے؛ وقت اور علامت لکھ کر مدد مانگیں۔'},
  {posts:privacy,image:'/blog-assets/freevideo-privacy-1200.webp',alt:'ذاتی معلومات سے پاک محفوظ ویڈیو کال کا ماحول',diagnosis:'ویب پتے، permissions، share ہونے والی اسکرین اور پس منظر میں نظر آنے والی شناختی تفصیل دیکھیں۔',steps:'درست domain کی تصدیق کریں، صرف مطلوبہ اجازت دیں، نجی tabs بند کریں اور کال کے بعد sharing روکیں۔',fallback:'کسی سے OTP، پاس ورڈ یا remote access مانگا جائے تو کال روکیں؛ اس معلومات کو کسی کے ساتھ نہ بانٹیں۔'},
  {posts:family,image:'/blog-assets/freevideo-ios-1200.webp',alt:'گھر میں خاندان کے ساتھ آن لائن ملاقات کی تیاری',diagnosis:'کال میں شامل افراد، ان کی device سہولت، وقت اور گفتگو کی باری پہلے واضح کریں۔',steps:'ایک منتظم چنیں، لنک پہلے بھیجیں، آواز کی مختصر جانچ کریں اور غیر بولنے والوں کے لیے mute کا طریقہ سمجھائیں۔',fallback:'کسی کو camera آن کرنے یا بات میں شامل ہونے پر مجبور نہ کریں؛ audio یا بعد کا پیغام بھی درست متبادل ہے۔'},
  {posts:learning,image:'/blog-assets/freevideo-ios-1200.webp',alt:'آن لائن سبق اور مطالعے کے لیے تیار جگہ',diagnosis:'مواد پڑھنے کے قابل ہے یا نہیں، آواز صاف ہے یا نہیں اور سبق کا ایک واضح ہدف ہے یا نہیں، پہلے دیکھیں۔',steps:'کتاب/نوٹس تیار رکھیں، فون کو سہارا دیں، ایک سوال فی بار لیں اور اختتام پر اہم نکات لکھیں۔',fallback:'اگر ویڈیو کمزور ہو تو اجازت لے کر آواز جاری رکھیں اور سبق کا باقی حصہ متن یا تصویر سے مکمل کریں۔'},
  {posts:meeting,image:'/blog-assets/freevideo-ios-1200.webp',alt:'ویڈیو میٹنگ کے لیے صاف اور منظم میز',diagnosis:'دعوت میں تاریخ، مقامی وقت، مقصد، link اور backup رابطہ واضح ہیں یا نہیں جانچیں۔',steps:'مختصر ایجنڈا پہلے بھیجیں، وقت پر شامل ہوں، ایک شخص نوٹس لے اور فیصلوں کے ساتھ ذمہ دار لکھیں۔',fallback:'کوئی دیر سے آئے تو ایک دو سطروں کا خلاصہ دیں؛ پوری میٹنگ دوبارہ شروع کرنے کی ضرورت نہیں۔'},
  {posts:sharing,image:'/blog-assets/freevideo-call-1200.webp',alt:'فون اور کمپیوٹر کے درمیان فائل شیئر کرنے کی تیاری',diagnosis:'فائل کا link کس کے لیے کھلا ہے، صحیح version کون سا ہے اور تصویر/دستاویز میں نجی چیز تو نہیں، دیکھیں۔',steps:'صرف مطلوبہ فائل دیں، viewer access چنیں، نام/تاریخ واضح لکھیں اور وصول کنندہ سے link کھلنے کی تصدیق لیں۔',fallback:'کام مکمل ہونے پر share permissions دیکھیں اور غیر ضروری رسائی بند کریں؛ کھلا link مستقل چھوڑنا ضروری نہیں۔'},
  {posts:access,image:'/blog-assets/freevideo-android-1200.webp',alt:'ویڈیو گفتگو کے لیے قابل رسائی فون ترتیب',diagnosis:'دوسرے شخص کی ترجیح پوچھیں: captions، سادہ لنک، تحریری خلاصہ یا وقفہ ہر کسی کے لیے ایک سا نہیں ہوتا۔',steps:'بات سے پہلے ضرورت پوچھیں، camera frame اور متن واضح رکھیں، گفتگو کی باری دیں اور اہم بات تحریر میں بھیجیں۔',fallback:'مدد کا طریقہ خود فرض نہ کریں؛ مختصر سوال کریں اور دوسرے شخص کو اپنی ترجیح بتانے کا وقت دیں۔'},
  {posts:language,image:'/blog-assets/freevideo-call-1200.webp',alt:'اردو اور کئی زبانوں میں پیغام کی تیاری',diagnosis:'نام، نمبر، تاریخ، زبان کی سمت اور ترجمے کا مطلب بھیجنے سے پہلے دوبارہ پڑھیں۔',steps:'ایک خیال فی پیغام رکھیں، نام/وقت الگ تصدیق کریں اور مشکل لفظ سمجھ نہ آئے تو مثال مانگیں۔',fallback:'خودکار آواز سے متن یا ترجمے کو بھیجنے سے پہلے پڑھیں؛ حساس معلومات خودکار transcript میں نہ بولیں۔'}
];
function addGuideDepth(post: BlogPost, group: GuideGroup): BlogPost {
  const first=post.sections[0];
  const keyPoint=first.body.split(/\n\n+/)[0].replace(/[۔؟]+$/,'');
  return {
    ...post,image:group.image,imageAlt:`${group.alt}: ${post.title}`,
    sections:[
      ...post.sections,
      {heading:'عملی جانچ: ایک وقت میں ایک چیز',body:`“${post.title}” کا حل آزماتے وقت پہلے یہ مخصوص بات دیکھیں: ${keyPoint}۔ ${group.diagnosis}\n\nپہلے مسئلے کی حالت نوٹ کریں، پھر صرف ایک چھوٹی تبدیلی کریں۔ اس سے معلوم ہوگا کہ بہتری کس قدم سے آئی اور پہلی ترتیب پر واپس جانا بھی آسان رہے گا۔`},
      {heading:'ترتیب وار آزمائیں',body:`${group.steps}\n\nاس تحریر میں بتایا گیا ${first.heading.toLocaleLowerCase()} والا قدم پہلے مکمل کریں، پھر نتیجہ دیکھیں۔ اگر مسئلہ باقی رہے تو ایک بار دوسرے device یا رابطے کے ساتھ موازنہ کریں اور اپنے نوٹس میں وقت، ایپ اور نیٹ ورک درج کریں۔`},
      {heading:'مسئلہ برقرار رہے تو',body:`${group.fallback}\n\nبغیر ضرورت ایپ حذف، فون reset یا تمام اجازتیں فعال نہ کریں۔ اگر مدد مانگنی پڑے تو صرف error کا متن اور device/version بتائیں؛ پاس ورڈ، OTP، private key یا ذاتی گفتگو کا screenshot کسی کو نہ بھیجیں۔`}
    ]
  };
}
const legacyGroups=groups.map(group=>group.posts.map(post=>addGuideDepth(post,group)));
const legacyGuides: BlogPost[] = Array.from({length:Math.max(...legacyGroups.map(group=>group.length))},(_,position)=>legacyGroups.flatMap(group=>group[position]?[group[position]]:[])).flat();
export const guideBlogPosts: BlogPost[] = [...newBlogPosts.slice(0,15),...legacyGuides.slice(0,5),...newBlogPosts.slice(15),...legacyGuides.slice(5)];
