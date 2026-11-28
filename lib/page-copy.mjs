export const INTENTS = ['without-registration', 'ladies', 'night', 'free', 'no-app', 'whatsapp'];

const T = {
  ur: {
    profileTitle: (t, c) => `${t} — ${c} میں ویڈیو چیٹ`,
    profileDesc: (t, c) => `${t}، ${c} میں دستیاب۔ واٹس ایپ پر پیغام بھیج کر وقت طے کریں۔ رجسٹریشن نہیں، ایپ نہیں۔`,
    cityTitle: c => `${c} میں مفت ویڈیو چیٹ — پروفائلز اور وقت`,
    cityDesc: c => `${c} میں آن لائن پروفائلز دیکھیں، وقت دیکھیں اور واٹس ایپ پر رابطہ کریں۔ کوئی رجسٹریشن نہیں، کوئی ایپ نہیں۔`,
    cityH1: c => `${c} میں مفت ویڈیو چیٹ`,
    cityIntro: c => `${c} میں ویڈیو چیٹ کے لیے پروفائلز نیچے ہیں۔ ہر پروفائل پر وقت اور جگہ لکھی ہے، آپ صرف واٹس ایپ پر پیغام بھیجتے ہیں۔ کوئی اکاؤنٹ بنانا نہیں، کوئی ایپ ڈاؤن لوڈ نہیں۔`,
    countryTitle: c => `${c} میں مفت ویڈیو چیٹ — شہر کے حساب سے`,
    countryDesc: c => `${c} کے شہروں میں آن لائن پروفائلز۔ شہر منتخب کریں، وقت دیکھیں اور واٹس ایپ پر رابطہ کریں۔`,
    countryH1: c => `${c} میں مفت ویڈیو چیٹ`,
    countryIntro: c => `نیچے ${c} کے شہر ہیں۔ شہر منتخب کریں اور وہاں دستیاب پروفائلز دیکھیں۔ رابطہ ہمیشہ واٹس ایپ پر ہوتا ہے۔`,
    intentTitle: s => `${s.title} — مفت ویڈیو چیٹ`,
    intentDesc: s => `${s.desc} رجسٹریشن نہیں، ایپ نہیں، کوئی ادائیگی نہیں۔`,
    intentH1: s => s.title,
    intentIntro: s => s.intro,
    faqTitle: 'عام سوالات',
    faq: c => [
      ['کیا رجسٹریشن کرنی پڑتی ہے؟', 'نہیں۔ پروفائل منتخب کریں اور واٹس ایپ پر پیغام بھیجیں، بس۔'],
      ['کوئی ایپ ڈاؤن لوڈ کرنی ہے؟', 'نہیں۔ سائٹ براؤزر میں کھلتی ہے، رابطہ واٹس ایپ پر ہوتا ہے۔'],
      ['پیسے کب دینے ہوتے ہیں؟', 'ملاقات شروع ہونے پر نقد۔ ایڈوانس نہیں۔'],
      [`${c} میں کہاں مل سکتی ہیں؟`, `${c} کے مرکزی علاقوں اور ہوٹلوں میں۔ وقت واٹس ایپ پر طے ہوتا ہے۔`]
    ],
    browse: 'پروفائلز دیکھیں', available: 'دستیاب', viewProfile: 'پروفائل دیکھیں', cities: 'شہر', otherCities: 'دوسرے شہر', back: 'واپس'
  },
  en: {
    profileTitle: (t, c) => `${t} — Video Chat in ${c}`,
    profileDesc: (t, c) => `${t}, available in ${c}. Send a WhatsApp message to fix a time. No registration, no app.`,
    cityTitle: c => `Free Video Chat in ${c} — Profiles and Hours`,
    cityDesc: c => `Browse online profiles in ${c}, check their hours and contact on WhatsApp. No registration, no app.`,
    cityH1: c => `Free Video Chat in ${c}`,
    cityIntro: c => `Profiles for video chat in ${c} are listed below. Each one shows hours and area, and you only send a WhatsApp message. No account, no download.`,
    countryTitle: c => `Free Video Chat in ${c} — by City`,
    countryDesc: c => `Online profiles across cities in ${c}. Pick a city, check the hours and contact on WhatsApp.`,
    countryH1: c => `Free Video Chat in ${c}`,
    countryIntro: c => `Cities in ${c} are below. Pick one and see who is listed there. Contact always happens on WhatsApp.`,
    intentTitle: s => `${s.title} — Free Video Chat`,
    intentDesc: s => `${s.desc} No registration, no app, no payment.`,
    intentH1: s => s.title,
    intentIntro: s => s.intro,
    faqTitle: 'Common questions',
    faq: c => [
      ['Do I need to register?', 'No. Pick a profile and send a WhatsApp message.'],
      ['Do I need to download an app?', 'No. The site opens in your browser and contact happens on WhatsApp.'],
      ['When do I pay?', 'Cash at the start of the meeting. No advance payment.'],
      [`Where can we meet in ${c}?`, `Central areas and hotels in ${c}. The time is agreed on WhatsApp.`]
    ],
    browse: 'Browse profiles', available: 'Available', viewProfile: 'View profile', cities: 'Cities', otherCities: 'Other cities', back: 'Back'
  },
  tr: {
    profileTitle: (t, c) => `${t} — ${c} görüntülü sohbet`,
    profileDesc: (t, c) => `${t}, ${c} bölgesinde müsait. Saat için WhatsApp'tan yaz. Kayıt yok, uygulama yok.`,
    cityTitle: c => `${c} ücretsiz görüntülü sohbet — profiller ve saatler`,
    cityDesc: c => `${c} bölgesindeki çevrimiçi profillere bak, saatlerini gör ve WhatsApp'tan ulaş. Kayıt yok, uygulama yok.`,
    cityH1: c => `${c} ücretsiz görüntülü sohbet`,
    cityIntro: c => `${c} için profiller aşağıda. Her birinde saat ve bölge yazıyor, sen sadece WhatsApp'tan yazıyorsun. Hesap yok, indirme yok.`,
    countryTitle: c => `${c} ücretsiz görüntülü sohbet — şehre göre`,
    countryDesc: c => `${c} şehirlerindeki çevrimiçi profiller. Şehir seç, saatleri gör ve WhatsApp'tan ulaş.`,
    countryH1: c => `${c} ücretsiz görüntülü sohbet`,
    countryIntro: c => `Aşağıda ${c} şehirleri var. Birini seç ve orada listelenenleri gör. İletişim her zaman WhatsApp'tan.`,
    intentTitle: s => `${s.title} — ücretsiz görüntülü sohbet`,
    intentDesc: s => `${s.desc} Kayıt yok, uygulama yok, ödeme yok.`,
    intentH1: s => s.title,
    intentIntro: s => s.intro,
    faqTitle: 'Sık sorulanlar',
    faq: c => [
      ['Kayıt olmam gerekiyor mu?', 'Hayır. Profil seç ve WhatsApp\'tan yaz.'],
      ['Uygulama indirmem gerekiyor mu?', 'Hayır. Site tarayıcıda açılır, iletişim WhatsApp\'tan olur.'],
      ['Ödemeyi ne zaman yapıyorum?', 'Görüşme başında nakit. Ön ödeme yok.'],
      [`${c} içinde nerede buluşulur?`, `${c} merkez ve oteller. Saat WhatsApp'tan ayarlanır.`]
    ],
    browse: 'Profillere bak', available: 'Müsait', viewProfile: 'Profili gör', cities: 'Şehirler', otherCities: 'Diğer şehirler', back: 'Geri'
  },
  bn: {
    profileTitle: (t, c) => `${t} — ${c} এ ভিডিও চ্যাট`,
    profileDesc: (t, c) => `${t}, ${c} এ পাওয়া যান। সময় ঠিক করতে হোয়াটসঅ্যাপে লিখুন। রেজিস্ট্রেশন নেই, অ্যাপ নেই।`,
    cityTitle: c => `${c} এ ফ্রি ভিডিও চ্যাট — প্রোফাইল ও সময়`,
    cityDesc: c => `${c} এর অনলাইন প্রোফাইল দেখুন, সময় দেখুন এবং হোয়াটসঅ্যাপে যোগাযোগ করুন। রেজিস্ট্রেশন নেই, অ্যাপ নেই।`,
    cityH1: c => `${c} এ ফ্রি ভিডিও চ্যাট`,
    cityIntro: c => `${c} এর প্রোফাইল নিচে দেওয়া। প্রতিটিতে সময় ও এলাকা লেখা, আপনি শুধু হোয়াটসঅ্যাপে লিখবেন। অ্যাকাউন্ট নেই, ডাউনলোড নেই।`,
    countryTitle: c => `${c} এ ফ্রি ভিডিও চ্যাট — শহর অনুযায়ী`,
    countryDesc: c => `${c} এর শহরগুলোতে অনলাইন প্রোফাইল। শহর বেছে নিন, সময় দেখুন এবং হোয়াটসঅ্যাপে যোগাযোগ করুন।`,
    countryH1: c => `${c} এ ফ্রি ভিডিও চ্যাট`,
    countryIntro: c => `নিচে ${c} এর শহরগুলো আছে। একটি বেছে নিয়ে সেখানে কারা আছেন দেখুন। যোগাযোগ সবসময় হোয়াটসঅ্যাপে।`,
    intentTitle: s => `${s.title} — ফ্রি ভিডিও চ্যাট`,
    intentDesc: s => `${s.desc} রেজিস্ট্রেশন নেই, অ্যাপ নেই, পেমেন্ট নেই।`,
    intentH1: s => s.title,
    intentIntro: s => s.intro,
    faqTitle: 'সাধারণ প্রশ্ন',
    faq: c => [
      ['রেজিস্ট্রেশন করতে হয়?', 'না। প্রোফাইল বেছে নিয়ে হোয়াটসঅ্যাপে লিখুন।'],
      ['অ্যাপ ডাউনলোড করতে হয়?', 'না। সাইট ব্রাউজারে খোলে, যোগাযোগ হোয়াটসঅ্যাপে হয়।'],
      ['টাকা কখন দিতে হয়?', 'দেখা শুরুর সময় নগদ। অগ্রিম নেই।'],
      [`${c} এ কোথায় দেখা হয়?`, `${c} এর কেন্দ্রীয় এলাকা ও হোটেলে। সময় হোয়াটসঅ্যাপে ঠিক হয়।`]
    ],
    browse: 'প্রোফাইল দেখুন', available: 'পাওয়া যান', viewProfile: 'প্রোফাইল দেখুন', cities: 'শহর', otherCities: 'অন্য শহর', back: 'ফিরে যান'
  }
};

const INTENT_COPY = {
  'without-registration': {
    en: { title: 'Video Chat Without Registration', desc: 'Talk without creating an account.', intro: 'No form, no email, no password. You pick a profile and open WhatsApp. That is the whole sign-up.' },
    ur: { title: 'بغیر رجسٹریشن ویڈیو چیٹ', desc: 'بغیر اکاؤنٹ بنائے بات کریں۔', intro: 'کوئی فارم، کوئی ای میل، کوئی پاس ورڈ نہیں۔ آپ پروفائل منتخب کرتے ہیں اور واٹس ایپ کھولتے ہیں۔ سائن اپ بس یہی ہے۔' },
    tr: { title: 'Kayıt olmadan görüntülü sohbet', desc: 'Hesap açmadan görüşün.', intro: 'Form yok, e-posta yok, şifre yok. Profili seçip WhatsApp\'ı açıyorsun. Kayıt dediğin bu.' },
    bn: { title: 'রেজিস্ট্রেশন ছাড়া ভিডিও চ্যাট', desc: 'অ্যাকাউন্ট না খুলেই কথা বলুন।', intro: 'ফর্ম নেই, ইমেইল নেই, পাসওয়ার্ড নেই। প্রোফাইল বেছে হোয়াটসঅ্যাপ খুলবেন। সাইনআপ বলতে এটাই।' }
  },
  ladies: {
    en: { title: 'Video Chat with Ladies', desc: 'Profiles listed by women.', intro: 'The list below is women only, with their hours. Useful if you would rather not guess who is on the other side.' },
    ur: { title: 'لڑکیوں سے ویڈیو چیٹ', desc: 'خواتین کی پروفائلز۔', intro: 'نیچے صرف خواتین کی پروفائلز اور ان کے اوقات ہیں۔ اگر آپ اندازہ نہیں لگانا چاہتے کہ سامنے کون ہے، یہ فہرست آسان ہے۔' },
    tr: { title: 'Bayanlarla görüntülü sohbet', desc: 'Kadın profilleri.', intro: 'Aşağıdaki liste sadece kadınlar ve saatleri. Karşıda kimin olduğunu tahmin etmek istemiyorsan bu liste işini görür.' },
    bn: { title: 'মেয়েদের সাথে ভিডিও চ্যাট', desc: 'মহিলাদের প্রোফাইল।', intro: 'নিচের তালিকায় শুধু মহিলারা ও তাদের সময় আছে। অপর পাশে কে আছেন অনুমান করতে না চাইলে এই তালিকা কাজে দেবে।' }
  },
  night: {
    en: { title: 'Night Video Chat', desc: 'Late hours, including after midnight.', intro: 'For casino exits, late shifts and sleepless nights. Profiles below are open late; write 10-15 minutes ahead.' },
    ur: { title: 'رات کی ویڈیو چیٹ', desc: 'دیر تک، آدھی رات کے بعد بھی۔', intro: 'دیر کی شام، کھلی راتیں۔ نیچے والی پروفائلز دیر تک دستیاب ہیں؛ 10-15 منٹ پہلے لکھیں۔' },
    tr: { title: 'Gece görüntülü sohbet', desc: 'Geç saatler, gece yarısından sonra dahil.', intro: 'Geç çıkışlar ve uykusuz geceler için. Aşağıdaki profiller geç saate açık; 10-15 dakika önce yaz.' },
    bn: { title: 'রাতের ভিডিও চ্যাট', desc: 'দেরি পর্যন্ত, মাঝরাতের পরও।', intro: 'দেরি রাতের জন্য। নিচের প্রোফাইলগুলো দেরি পর্যন্ত পাওয়া যায়; ১০-১৫ মিনিট আগে লিখুন।' }
  },
  free: {
    en: { title: 'Free Video Chat', desc: 'No subscription and no credit card.', intro: 'Browsing and messaging cost nothing. You only pay the person you meet, cash, at the start.' },
    ur: { title: 'مفت ویڈیو چیٹ', desc: 'کوئی سبسکرپشن نہیں، کوئی کارڈ نہیں۔', intro: 'دیکھنا اور پیغام بھیجنا مفت ہے۔ پیسے صرف اسی شخص کو دیتے ہیں جس سے ملتے ہیں، شروع میں نقد۔' },
    tr: { title: 'Ücretsiz görüntülü sohbet', desc: 'Abonelik yok, kart yok.', intro: 'Bakmak ve yazmak ücretsiz. Sadece görüştüğün kişiye, başta nakit ödersin.' },
    bn: { title: 'ফ্রি ভিডিও চ্যাট', desc: 'সাবস্ক্রিপশন নেই, কার্ড নেই।', intro: 'দেখা ও বার্তা পাঠানো ফ্রি। টাকা শুধু যাঁর সাথে দেখা করবেন তাঁকে, শুরুতেই নগদ।' }
  },
  'no-app': {
    en: { title: 'Video Chat Without an App', desc: 'Works in the browser.', intro: 'Nothing to install. The site opens in your phone browser and the conversation continues on WhatsApp, which most people already have.' },
    ur: { title: 'بغیر ایپ ویڈیو چیٹ', desc: 'براؤزر میں چلتی ہے۔', intro: 'کچھ انسٹال نہیں کرنا۔ سائٹ فون کے براؤزر میں کھلتی ہے اور بات واٹس ایپ پر چلتی ہے، جو زیادہ تر لوگوں کے پاس پہلے سے ہے۔' },
    tr: { title: 'Uygulamasız görüntülü sohbet', desc: 'Tarayıcıda çalışır.', intro: 'Kurulum yok. Site telefonun tarayıcısında açılır, görüşme çoğu kişide zaten olan WhatsApp\'ta sürer.' },
    bn: { title: 'অ্যাপ ছাড়া ভিডিও চ্যাট', desc: 'ব্রাউজারে চলে।', intro: 'কিছু ইনস্টল করতে হয় না। সাইট ফোনের ব্রাউজারে খোলে, কথা চলতে থাকে হোয়াটসঅ্যাপে, যা বেশিরভাগেরই আগে থেকে আছে।' }
  },
  whatsapp: {
    en: { title: 'Video Chat on WhatsApp', desc: 'Contact straight on WhatsApp.', intro: 'Every profile links to WhatsApp. One message with your area and hour is enough; no long introduction needed.' },
    ur: { title: 'واٹس ایپ پر ویڈیو چیٹ', desc: 'سیدھا واٹس ایپ پر رابطہ۔', intro: 'ہر پروفائل واٹس ایپ پر لے جاتی ہے۔ علاقہ اور وقت لکھا ایک پیغام کافی ہے؛ لمبی تعارف کی ضرورت نہیں۔' },
    tr: { title: 'WhatsApp\'ta görüntülü sohbet', desc: 'Doğrudan WhatsApp\'tan ulaş.', intro: 'Her profil WhatsApp\'a gider. Bölge ve saati yazdığın tek mesaj yeter; uzun tanıtım gerekmez.' },
    bn: { title: 'হোয়াটসঅ্যাপে ভিডিও চ্যাট', desc: 'সরাসরি হোয়াটসঅ্যাপে যোগাযোগ।', intro: 'প্রতিটি প্রোফাইল হোয়াটসঅ্যাপে নিয়ে যায়। এলাকা ও সময় লিখে একটি বার্তাই যথেষ্ট; লম্বা পরিচয় লাগে না।' }
  }
};

export function pageCopy(type, lang, data = {}) {
  const t = T[lang] || T.en;
  if (type === 'profile') return { title: t.profileTitle(data.title, data.city), description: t.profileDesc(data.title, data.city) };
  if (type === 'city') return { title: t.cityTitle(data.city), description: t.cityDesc(data.city), h1: t.cityH1(data.city), intro: t.cityIntro(data.city), faqTitle: t.faqTitle, faq: t.faq(data.city), ui: ui(t) };
  if (type === 'country') return { title: t.countryTitle(data.country), description: t.countryDesc(data.country), h1: t.countryH1(data.country), intro: t.countryIntro(data.country), faqTitle: t.faqTitle, faq: t.faq(data.country), ui: ui(t) };
  const base = INTENT_COPY[data.slug]?.[lang] || INTENT_COPY[data.slug]?.en || { title: data.slug, desc: '', intro: '' };
  return { title: t.intentTitle(base), description: t.intentDesc(base), h1: t.intentH1(base), intro: t.intentIntro(base), faqTitle: t.faqTitle, faq: t.faq(''), ui: ui(t) };
}

function ui(t) {
  return { browse: t.browse, available: t.available, viewProfile: t.viewProfile, cities: t.cities, otherCities: t.otherCities, back: t.back };
}
