export const INTENTS = ['without-registration', 'ladies', 'night', 'free', 'no-app', 'whatsapp'];

const CITY_TIPS_UR = {
  "karachi": "ویڈیو کال شروع کرنے سے پہلے انٹرنیٹ کنکشن اور کیمرے کی اجازت چیک کریں۔",
  "lahore": "مختصر اور شائستہ پیغام سے آغاز کریں؛ کال کرنے سے پہلے دوسرے شخص سے اجازت لیں۔",
  "islamabad": "اگر آپ مشترکہ جگہ پر ہیں تو ہیڈفون استعمال کریں اور اپنی نجی معلومات محفوظ رکھیں۔",
  "rawalpindi": "کمزور موبائل سگنل کی صورت میں قابل اعتماد وائی فائی یا کم ویڈیو معیار آزما سکتے ہیں۔",
  "faisalabad": "چیٹ شروع کرنے سے پہلے فون کی بیٹری اور ڈیٹا پیکج چیک کرنا مفید ہے۔",
  "peshawar": "نامعلوم لنک یا غیر متوقع رقم کے مطالبے پر اپنی ذاتی یا مالی معلومات نہ دیں۔",
  "multan": "ویڈیو گفتگو کے لیے پرسکون جگہ اور مناسب روشنی منتخب کریں۔",
  "gujranwala": "اگر جواب نہ آئے تو کچھ دیر بعد دوبارہ کوشش کریں اور بار بار پیغام بھیجنے سے گریز کریں۔"
};

const T = {
  ur: {
    profileTitle: (t, c) => `${t} — ${c} میں ویڈیو چیٹ`,
    profileDesc: (t, c) => `${t}، ${c} کا آن لائن پروفائل۔ مفت ویڈیو چیٹ اور رابطے کے اختیارات دیکھیں۔`,
    cityTitle: c => `${c} میں مفت ویڈیو چیٹ — پروفائلز اور وقت`,
    cityDesc: c => `${c} کے پروفائلز دیکھیں۔ اشتہارات کے تعاون سے مفت آن لائن ویڈیو چیٹ اور رابطے کے اختیارات۔`,
    cityH1: c => `${c} میں مفت ویڈیو چیٹ`,
    cityIntro: c => `${c} کے لیے درج پروفائلز دیکھیں۔ ہماری مفت آن لائن ویڈیو چیٹ اشتہارات سے چلتی ہے۔ رابطے کے اوقات مختلف ہو سکتے ہیں، دوسروں کی رضامندی کا احترام کریں۔`,
    countryTitle: c => `${c} میں مفت ویڈیو چیٹ — شہر کے حساب سے`,
    countryDesc: c => `${c} کے شہروں کے لیے مفت آن لائن ویڈیو چیٹ اور پروفائلز کی فہرست۔`,
    countryH1: c => `${c} میں مفت ویڈیو چیٹ`,
    countryIntro: c => `${c} کے شہروں کی فہرست میں پروفائلز اور آن لائن رابطے کے اختیارات دیکھیں۔ سروس مفت اور اشتہارات کی مدد سے چلتی ہے۔ چیٹ میں پاس ورڈ یا ادائیگی کی معلومات نہ دیں۔`,
    intentTitle: s => `${s.title} — مفت ویڈیو چیٹ`,
    intentDesc: s => `${s.desc} رجسٹریشن نہیں، ایپ نہیں، کوئی ادائیگی نہیں۔`,
    intentH1: s => s.title,
    intentIntro: s => s.intro,
    faqTitle: 'عام سوالات',
    faq: c => [
      ['کیا رجسٹریشن کرنی پڑتی ہے؟', 'نہیں۔ پروفائل منتخب کریں اور واٹس ایپ پر پیغام بھیجیں، بس۔'],
      ['کوئی ایپ ڈاؤن لوڈ کرنی ہے؟', 'ویب سائٹ براؤزر میں کھلتی ہے۔ رابطے کی دوسری سروس کی اپنی ایپ یا اکاؤنٹ کی ضرورت ہو سکتی ہے۔'],
      ['کیا ویڈیو چیٹ مفت ہے؟', 'جی ہاں۔ سروس اشتہارات سے چلتی ہے؛ سبسکرپشن یا ادائیگی درکار نہیں۔'],
      ['کیا یہ آن لائن سروس ہے؟', 'جی ہاں۔ آپ اپنے آلے سے آن لائن سروس استعمال کر سکتے ہیں۔']
    ],
    browse: 'پروفائلز دیکھیں', available: 'دستیاب', viewProfile: 'پروفائل دیکھیں', cities: 'شہر', otherCities: 'دوسرے شہر', back: 'واپس'
  },
  en: {
    profileTitle: (t, c) => `${t} — Video Chat in ${c}`,
    profileDesc: (t, c) => `View the online profile for ${t}${c ? ' in '+c : ''}. Free video chat and online contact options.`,
    cityTitle: c => `Free Video Chat in ${c} — Profiles and Hours`,
    cityDesc: c => `Browse profiles listed for ${c}. Free online video chat supported by advertising.`,
    cityH1: c => `Free Video Chat in ${c}`,
    cityIntro: c => `Browse the profiles listed for ${c}. This is free online video chat supported by advertising; you can use the website from your browser. Choose a profile to see its contact options, and respect the other person’s choice to respond.`,
    countryTitle: c => `Free Video Chat in ${c} — by City`,
    countryDesc: c => `Explore video chat profiles across cities in ${c}; free online service supported by advertising.`,
    countryH1: c => `Free Video Chat in ${c}`,
    countryIntro: c => `Explore the city listings for ${c} to find profiles and online contact options. Our free service is supported by advertising. A profile may not be available at all times; never share passwords or payment details in a chat.`,
    intentTitle: s => `${s.title} — Free Video Chat`,
    intentDesc: s => `${s.desc} No registration, no app, no payment.`,
    intentH1: s => s.title,
    intentIntro: s => s.intro,
    faqTitle: 'Common questions',
    faq: c => [
      ['Do I need to register?', 'No. Pick a profile and send a WhatsApp message.'],
      ['Do I need to download an app?', 'No. The site opens in your browser and contact happens on WhatsApp.'],
      ['Is video chat free?', 'Yes. The service is supported by advertising, with no subscription or service fee.'],
      ['Is this an online service?', 'Yes. You can use the service online from your own device.']
    ],
    browse: 'Browse profiles', available: 'Available', viewProfile: 'View profile', cities: 'Cities', otherCities: 'Other cities', back: 'Back'
  },
  tr: {
    profileTitle: (t, c) => `${t} — ${c} görüntülü sohbet`,
    profileDesc: (t, c) => `${t}${c ? ' — '+c : ''} çevrimiçi profili. Ücretsiz görüntülü sohbet ve iletişim seçenekleri.`,
    cityTitle: c => `${c} ücretsiz görüntülü sohbet — profiller ve saatler`,
    cityDesc: c => `${c} bölgesindeki çevrimiçi profillere bak, saatlerini gör ve WhatsApp'tan ulaş. Kayıt yok, uygulama yok.`,
    cityH1: c => `${c} ücretsiz görüntülü sohbet`,
    cityIntro: c => `${c} için listelenen profilleri inceleyin. Reklamlarla desteklenen ücretsiz çevrimiçi sohbet hizmetimiz tarayıcıdan açılır. Profilin iletişim seçeneklerini kontrol edin ve karşı tarafın yanıt vermeme tercihine saygı gösterin.`,
    countryTitle: c => `${c} ücretsiz görüntülü sohbet — şehre göre`,
    countryDesc: c => `${c} şehirlerindeki çevrimiçi profiller. Şehir seç, saatleri gör ve WhatsApp'tan ulaş.`,
    countryH1: c => `${c} ücretsiz görüntülü sohbet`,
    countryIntro: c => `${c} şehirlerinin listelerinden profilleri ve çevrimiçi iletişim seçeneklerini inceleyin. Hizmet reklamlarla desteklenir ve ücretsizdir. Sohbette şifre veya ödeme bilgisi paylaşmayın.`,
    intentTitle: s => `${s.title} — ücretsiz görüntülü sohbet`,
    intentDesc: s => `${s.desc} Kayıt yok, uygulama yok, ödeme yok.`,
    intentH1: s => s.title,
    intentIntro: s => s.intro,
    faqTitle: 'Sık sorulanlar',
    faq: c => [
      ['Kayıt olmam gerekiyor mu?', 'Hayır. Profil seç ve WhatsApp\'tan yaz.'],
      ['Uygulama indirmem gerekiyor mu?', 'Hayır. Site tarayıcıda açılır, iletişim WhatsApp\'tan olur.'],
      ['Görüntülü sohbet ücretsiz mi?', 'Evet. Hizmet reklam gelirleriyle desteklenir; abonelik veya hizmet ücreti yoktur.'],
      ['Hizmet çevrimiçi mi?', 'Evet. Kendi cihazınızdan çevrimiçi olarak kullanabilirsiniz.']
    ],
    browse: 'Profillere bak', available: 'Müsait', viewProfile: 'Profili gör', cities: 'Şehirler', otherCities: 'Diğer şehirler', back: 'Geri'
  },
  bn: {
    profileTitle: (t, c) => `${t} — ${c} এ ভিডিও চ্যাট`,
    profileDesc: (t, c) => `${t}, ${c} এর অনলাইন প্রোফাইল। বিনামূল্যে ভিডিও চ্যাট ও যোগাযোগের বিকল্প দেখুন।`,
    cityTitle: c => `${c} এ ফ্রি ভিডিও চ্যাট — প্রোফাইল ও সময়`,
    cityDesc: c => `${c} এর অনলাইন প্রোফাইল দেখুন, সময় দেখুন এবং হোয়াটসঅ্যাপে যোগাযোগ করুন। রেজিস্ট্রেশন নেই, অ্যাপ নেই।`,
    cityH1: c => `${c} এ ফ্রি ভিডিও চ্যাট`,
    cityIntro: c => `${c} এর তালিকাভুক্ত প্রোফাইল দেখুন। আমাদের বিনামূল্যের অনলাইন ভিডিও চ্যাট সেবা বিজ্ঞাপনের সহায়তায় চলে। যোগাযোগের বিকল্প দেখুন এবং অন্যের সম্মতিকে সম্মান করুন।`,
    countryTitle: c => `${c} এ ফ্রি ভিডিও চ্যাট — শহর অনুযায়ী`,
    countryDesc: c => `${c} এর শহরগুলোতে অনলাইন প্রোফাইল। শহর বেছে নিন, সময় দেখুন এবং হোয়াটসঅ্যাপে যোগাযোগ করুন।`,
    countryH1: c => `${c} এ ফ্রি ভিডিও চ্যাট`,
    countryIntro: c => `${c} এর শহরের তালিকায় প্রোফাইল ও অনলাইন যোগাযোগের বিকল্প দেখুন। বিজ্ঞাপনের সহায়তায় সেবা বিনামূল্যে চলে। চ্যাটে পাসওয়ার্ড বা অর্থপ্রদানের তথ্য দেবেন না।`,
    intentTitle: s => `${s.title} — ফ্রি ভিডিও চ্যাট`,
    intentDesc: s => `${s.desc} রেজিস্ট্রেশন নেই, অ্যাপ নেই, পেমেন্ট নেই।`,
    intentH1: s => s.title,
    intentIntro: s => s.intro,
    faqTitle: 'সাধারণ প্রশ্ন',
    faq: c => [
      ['রেজিস্ট্রেশন করতে হয়?', 'না। প্রোফাইল বেছে নিয়ে হোয়াটসঅ্যাপে লিখুন।'],
      ['অ্যাপ ডাউনলোড করতে হয়?', 'না। সাইট ব্রাউজারে খোলে, যোগাযোগ হোয়াটসঅ্যাপে হয়।'],
      ['ভিডিও চ্যাট কি বিনামূল্যে?', 'হ্যাঁ। বিজ্ঞাপনের আয়ে এই সেবা চলে; সাবস্ক্রিপশন বা সেবা ফি নেই।'],
      ['এটি কি অনলাইন সেবা?', 'হ্যাঁ। নিজের ডিভাইস থেকে অনলাইনে সেবাটি ব্যবহার করতে পারেন।']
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
    en: { title: 'Night Video Chat', desc: 'Late hours, including after midnight.', intro: 'Browse profiles if you prefer chatting in the evening. Availability varies; check the profile and try again later if there is no response.' },
    ur: { title: 'رات کی ویڈیو چیٹ', desc: 'دیر تک، آدھی رات کے بعد بھی۔', intro: 'شام یا رات کو آن لائن بات کرنے کے لیے پروفائلز دیکھیں۔ دستیابی مختلف ہو سکتی ہے؛ جواب نہ ملے تو بعد میں کوشش کریں۔' },
    tr: { title: 'Gece görüntülü sohbet', desc: 'Geç saatler, gece yarısından sonra dahil.', intro: 'Akşam veya gece sohbet etmek isteyenler profillere göz atabilir. Müsaitlik değişebilir; yanıt gelmezse sonra tekrar deneyin.' },
    bn: { title: 'রাতের ভিডিও চ্যাট', desc: 'দেরি পর্যন্ত, মাঝরাতের পরও।', intro: 'সন্ধ্যা বা রাতে অনলাইনে কথা বলতে প্রোফাইল দেখুন। উপলব্ধতা বদলাতে পারে; উত্তর না পেলে পরে আবার চেষ্টা করুন।' }
  },
  free: {
    en: { title: 'Free Video Chat', desc: 'No subscription and no credit card.', intro: 'Our online video chat service is free to use. Advertising revenue supports the service; there is no subscription or service fee.' },
    ur: { title: 'مفت ویڈیو چیٹ', desc: 'کوئی سبسکرپشن نہیں، کوئی کارڈ نہیں۔', intro: 'ہماری آن لائن ویڈیو چیٹ مفت ہے۔ سروس اشتہارات کی آمدنی سے چلتی ہے؛ کوئی سبسکرپشن یا سروس فیس نہیں۔' },
    tr: { title: 'Ücretsiz görüntülü sohbet', desc: 'Abonelik yok, kart yok.', intro: 'Çevrimiçi görüntülü sohbet hizmetimiz ücretsizdir. Reklam gelirleriyle desteklenir; abonelik veya hizmet ücreti yoktur.' },
    bn: { title: 'ফ্রি ভিডিও চ্যাট', desc: 'সাবস্ক্রিপশন নেই, কার্ড নেই।', intro: 'আমাদের অনলাইন ভিডিও চ্যাট সেবা বিনামূল্যে। বিজ্ঞাপনের আয়ে সেবা চলে; সাবস্ক্রিপশন বা সেবা ফি নেই।' }
  },
  'no-app': {
    en: { title: 'Video Chat Without an App', desc: 'Works in the browser.', intro: 'Nothing to install. The site opens in your phone browser and the conversation continues on WhatsApp, which most people already have.' },
    ur: { title: 'بغیر ایپ ویڈیو چیٹ', desc: 'براؤزر میں چلتی ہے۔', intro: 'کچھ انسٹال نہیں کرنا۔ سائٹ فون کے براؤزر میں کھلتی ہے اور بات واٹس ایپ پر چلتی ہے، جو زیادہ تر لوگوں کے پاس پہلے سے ہے۔' },
    tr: { title: 'Uygulamasız görüntülü sohbet', desc: 'Tarayıcıda çalışır.', intro: 'Kurulum yok. Site telefonun tarayıcısında açılır, görüşme çoğu kişide zaten olan WhatsApp\'ta sürer.' },
    bn: { title: 'অ্যাপ ছাড়া ভিডিও চ্যাট', desc: 'ব্রাউজারে চলে।', intro: 'কিছু ইনস্টল করতে হয় না। সাইট ফোনের ব্রাউজারে খোলে, কথা চলতে থাকে হোয়াটসঅ্যাপে, যা বেশিরভাগেরই আগে থেকে আছে।' }
  },
  whatsapp: {
    en: { title: 'Video Chat on WhatsApp', desc: 'Contact straight on WhatsApp.', intro: 'Every profile links to WhatsApp. You can start by sending a friendly message.' },
    ur: { title: 'واٹس ایپ پر ویڈیو چیٹ', desc: 'سیدھا واٹس ایپ پر رابطہ۔', intro: 'ہر پروفائل واٹس ایپ پر لے جاتی ہے۔ ایک دوستانہ پیغام سے بات شروع کریں۔' },
    tr: { title: 'WhatsApp\'ta görüntülü sohbet', desc: 'Doğrudan WhatsApp\'tan ulaş.', intro: 'Her profil WhatsApp\'a gider. Samimi bir mesajla çevrimiçi sohbeti başlatabilirsin.' },
    bn: { title: 'হোয়াটসঅ্যাপে ভিডিও চ্যাট', desc: 'সরাসরি হোয়াটসঅ্যাপে যোগাযোগ।', intro: 'প্রতিটি প্রোফাইল হোয়াটসঅ্যাপে নিয়ে যায়। একটি বন্ধুত্বপূর্ণ বার্তা দিয়ে অনলাইন আলাপ শুরু করুন।' }
  }
};

export function pageCopy(type, lang, data = {}) {
  const t = T[lang] || T.en;
  if (type === 'profile') return { title: t.profileTitle(data.title, data.city), description: t.profileDesc(data.title, data.city) };
  if (type === 'city') return { title: t.cityTitle(data.city), description: t.cityDesc(data.city), h1: t.cityH1(data.city), intro: t.cityIntro(data.city) + (lang === 'ur' && CITY_TIPS_UR[data.citySlug] ? ' ' + CITY_TIPS_UR[data.citySlug] : ''), faqTitle: t.faqTitle, faq: t.faq(data.city), ui: ui(t) };
  if (type === 'country') return { title: t.countryTitle(data.country), description: t.countryDesc(data.country), h1: t.countryH1(data.country), intro: t.countryIntro(data.country), faqTitle: t.faqTitle, faq: t.faq(data.country), ui: ui(t) };
  const base = INTENT_COPY[data.slug]?.[lang] || INTENT_COPY[data.slug]?.en || { title: data.slug, desc: '', intro: '' };
  return { title: t.intentTitle(base), description: t.intentDesc(base), h1: t.intentH1(base), intro: t.intentIntro(base), faqTitle: t.faqTitle, faq: t.faq(''), ui: ui(t) };
}

function ui(t) {
  return { browse: t.browse, available: t.available, viewProfile: t.viewProfile, cities: t.cities, otherCities: t.otherCities, back: t.back };
}
