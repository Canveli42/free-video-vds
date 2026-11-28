export const languages = [
  { id: 'en', label: 'English', dir: 'ltr' },
  { id: 'ur', label: 'اردو · Pakistan', dir: 'rtl' },
  { id: 'bn', label: 'বাংলা · Bangladesh', dir: 'ltr' },
  { id: 'hi', label: 'हिन्दी · India', dir: 'ltr' },
  { id: 'tr', label: 'Türkçe', dir: 'ltr' },
  { id: 'ar', label: 'العربية', dir: 'rtl' },
  { id: 'pa', label: 'ਪੰਜਾਬੀ', dir: 'ltr' },
  { id: 'ps', label: 'پښتو', dir: 'rtl' },
  { id: 'id', label: 'Bahasa Indonesia', dir: 'ltr' },
  { id: 'fa', label: 'فارسی', dir: 'rtl' },
] as const;

export type LanguageId = typeof languages[number]['id'];
export function detectLanguage(preferred: readonly string[]): LanguageId {
  for (const locale of preferred) {
    const base = locale.toLowerCase().split(/[-_]/)[0];
    if (languages.some(item => item.id === base)) return base as LanguageId;
  }
  return 'en';
}

export const languageCopy: Record<LanguageId, { offline: string; pleaseRead: string; note: string; click: string; clickWhatsApp: string; ads: string; portfolio: string; agency: string; models: string; homeTitle: string; homeSubtitle: string }> = {
  en: { offline: 'Model Offline', pleaseRead: 'Please Read', note: "During busy periods, our models may not be able to reply to every message. If you don’t hear back, please try again later. We’re working to welcome more models as soon as possible. Spending time on our site supports us at no extra cost through advertising revenue and helps us grow our model community.", click: 'Click', clickWhatsApp: 'Click WhatsApp', ads: 'Ads', portfolio: 'Model portfolio', agency: 'CAS Agency', models: 'Model Agency', homeTitle: 'Free Hot Video Chat', homeSubtitle: 'Meet Our Hot Models!' },
  ur: { offline: 'ماڈل دستیاب نہیں', pleaseRead: 'براہِ کرم پڑھیں', note: 'مصروف اوقات میں ہمارے ماڈلز ہر پیغام کا جواب نہیں دے پاتے۔ اگر آپ کو جواب نہ ملے تو براہِ کرم کچھ دیر بعد دوبارہ کوشش کریں۔ ہم جلد از جلد اپنی ٹیم میں مزید ماڈلز شامل کرنے کی کوشش کر رہے ہیں۔ ہماری ویب سائٹ پر وقت گزارنے سے اشتہارات کی آمدنی کے ذریعے، بغیر کسی اضافی خرچ کے، ہماری مدد ہوتی ہے اور ہمیں اپنی ماڈل کمیونٹی بڑھانے میں سہارا ملتا ہے۔', click: 'دیکھیں', clickWhatsApp: 'واٹس ایپ', ads: 'اشتہار', portfolio: 'ماڈلز کا پورٹ فولیو', agency: 'CAS ایجنسی', models: 'ماڈل ایجنسی', homeTitle: 'مفت ہاٹ ویڈیو چیٹ', homeSubtitle: 'ہماری خوبصورت ماڈلز سے ملیں!' },
  bn: { offline: 'মডেল এখন অফলাইনে', pleaseRead: 'অনুগ্রহ করে পড়ুন', note: 'ব্যস্ত সময়ে আমাদের মডেলরা প্রতিটি বার্তার উত্তর দিতে নাও পারেন। উত্তর না পেলে অনুগ্রহ করে পরে আবার চেষ্টা করুন। আমরা যত দ্রুত সম্ভব আরও মডেল যুক্ত করার চেষ্টা করছি। আমাদের সাইটে সময় কাটালে বিজ্ঞাপনের আয়ের মাধ্যমে, আপনার কোনো অতিরিক্ত খরচ ছাড়াই, আমাদের সহায়তা হয় এবং মডেল কমিউনিটি বাড়াতে সাহায্য করে।', click: 'দেখুন', clickWhatsApp: 'WhatsApp', ads: 'বিজ্ঞাপন', portfolio: 'মডেল পোর্টফোলিও', agency: 'CAS এজেন্সি', models: 'মডেল এজেন্সি', homeTitle: 'বিনামূল্যে হট ভিডিও চ্যাট', homeSubtitle: 'আমাদের আকর্ষণীয় মডেলদের সঙ্গে পরিচিত হন!' },
  hi: { offline: 'मॉडल अभी उपलब्ध नहीं', pleaseRead: 'कृपया पढ़ें', note: 'व्यस्त समय में हमारे मॉडल हर संदेश का जवाब नहीं दे पाते। यदि आपको जवाब न मिले, तो कृपया बाद में फिर कोशिश करें। हम जल्द से जल्द और मॉडल जोड़ने की कोशिश कर रहे हैं। हमारी साइट पर समय बिताने से विज्ञापन आय के ज़रिए, बिना किसी अतिरिक्त खर्च के, हमें सहयोग मिलता है और हमारी मॉडल कम्युनिटी बढ़ाने में मदद मिलती है।', click: 'देखें', clickWhatsApp: 'WhatsApp', ads: 'विज्ञापन', portfolio: 'मॉडल पोर्टफोलियो', agency: 'CAS एजेंसी', models: 'मॉडल एजेंसी', homeTitle: 'मुफ़्त हॉट वीडियो चैट', homeSubtitle: 'हमारी आकर्षक मॉडल्स से मिलें!' },
  tr: { offline: 'Model şu anda çevrimdışı', pleaseRead: 'Lütfen okuyun', note: 'Yoğun zamanlarda modellerimiz her mesaja yanıt veremeyebilir. Yanıt alamazsanız lütfen daha sonra tekrar deneyin. En kısa zamanda ekibimize yeni modeller katmaya çalışıyoruz. Sitemizde vakit geçirmeniz, reklam gelirleriyle bize hiçbir ek ücret ödemeden destek olur ve model topluluğumuzu büyütmemize yardımcı olur.', click: 'Tıkla', clickWhatsApp: 'WhatsApp', ads: 'Reklam', portfolio: 'Model portföyü', agency: 'CAS Ajansı', models: 'Model Ajansı', homeTitle: 'Ücretsiz Ateşli Görüntülü Sohbet', homeSubtitle: 'Modellerimizle Tanışın!' },
  ar: { offline: 'العارضة غير متاحة الآن', pleaseRead: 'يرجى القراءة', note: 'قد لا تتمكن عارضاتنا من الرد على كل الرسائل خلال أوقات الازدحام. إذا لم يصلك رد، يرجى المحاولة مرة أخرى لاحقًا. نسعى إلى إضافة المزيد من العارضات في أقرب وقت. إن قضاء وقتك على موقعنا يدعمنا دون أي تكلفة إضافية من خلال عائدات الإعلانات ويساعدنا على توسيع مجتمع العارضات.', click: 'اضغط', clickWhatsApp: 'واتساب', ads: 'إعلانات', portfolio: 'معرض العارضات', agency: 'وكالة CAS', models: 'وكالة عارضات', homeTitle: 'دردشة فيديو ساخنة مجانية', homeSubtitle: 'تعرّفوا على عارضاتنا الجميلات!' },
  pa: { offline: 'ਮਾਡਲ ਇਸ ਵੇਲੇ ਉਪਲਬਧ ਨਹੀਂ', pleaseRead: 'ਕਿਰਪਾ ਕਰਕੇ ਪੜ੍ਹੋ', note: 'ਰੁਝੇਵੇਂ ਵਾਲੇ ਸਮੇਂ ਸਾਡੇ ਮਾਡਲ ਹਰ ਸੁਨੇਹੇ ਦਾ ਜਵਾਬ ਨਹੀਂ ਦੇ ਸਕਦੇ। ਜੇ ਤੁਹਾਨੂੰ ਜਵਾਬ ਨਾ ਮਿਲੇ, ਤਾਂ ਕਿਰਪਾ ਕਰਕੇ ਬਾਅਦ ਵਿੱਚ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। ਅਸੀਂ ਜਲਦੀ ਤੋਂ ਜਲਦੀ ਹੋਰ ਮਾਡਲ ਸ਼ਾਮਲ ਕਰਨ ਦੀ ਕੋਸ਼ਿਸ਼ ਕਰ ਰਹੇ ਹਾਂ। ਸਾਡੀ ਸਾਈਟ ’ਤੇ ਸਮਾਂ ਬਿਤਾਉਣ ਨਾਲ ਇਸ਼ਤਿਹਾਰਾਂ ਦੀ ਆਮਦਨ ਰਾਹੀਂ, ਤੁਹਾਡੇ ਬਿਨਾਂ ਕਿਸੇ ਵਾਧੂ ਖ਼ਰਚੇ ਦੇ, ਸਾਨੂੰ ਸਹਾਇਤਾ ਮਿਲਦੀ ਹੈ ਅਤੇ ਮਾਡਲ ਭਾਈਚਾਰੇ ਨੂੰ ਵਧਾਉਣ ਵਿੱਚ ਮਦਦ ਮਿਲਦੀ ਹੈ।', click: 'ਵੇਖੋ', clickWhatsApp: 'WhatsApp', ads: 'ਇਸ਼ਤਿਹਾਰ', portfolio: 'ਮਾਡਲ ਪੋਰਟਫੋਲਿਓ', agency: 'CAS ਏਜੰਸੀ', models: 'ਮਾਡਲ ਏਜੰਸੀ', homeTitle: 'ਮੁਫ਼ਤ ਹੌਟ ਵੀਡੀਓ ਚੈਟ', homeSubtitle: 'ਸਾਡੇ ਮਾਡਲਾਂ ਨੂੰ ਮਿਲੋ!' },
  ps: { offline: 'ماډل دا مهال شتون نه لري', pleaseRead: 'مهرباني وکړئ ولولئ', note: 'د ډېرې بوختیا پر مهال زموږ ماډلونه ښايي هر پیغام ته ځواب ور نه کړای شي. که ځواب مو ترلاسه نه کړ، مهرباني وکړئ وروسته بیا هڅه وکړئ. موږ هڅه کوو چې ژر تر ژره نور ماډلونه هم خپلې ډلې ته ورزیات کړو. زموږ په وېبپاڼه کې ستاسو وخت تېرول د اعلانونو د عاید له لارې، بې له اضافي لګښت څخه، زموږ ملاتړ کوي او د ماډلونو د ټولنې په پراخولو کې مرسته کوي.', click: 'کلیک', clickWhatsApp: 'WhatsApp', ads: 'اعلانونه', portfolio: 'د ماډلونو نندارتون', agency: 'CAS اېجنسي', models: 'د ماډلونو اېجنسي', homeTitle: 'وړیا ګرمه ویډیو خبرې', homeSubtitle: 'زموږ له ماډلونو سره ووینئ!' },
  id: { offline: 'Model sedang offline', pleaseRead: 'Harap Dibaca', note: 'Saat sedang ramai, model kami mungkin tidak dapat membalas setiap pesan. Jika belum mendapat balasan, silakan coba lagi nanti. Kami sedang berupaya menambah model secepat mungkin. Dengan menghabiskan waktu di situs kami, Anda mendukung kami tanpa biaya tambahan melalui pendapatan iklan dan membantu kami mengembangkan komunitas model.', click: 'Klik', clickWhatsApp: 'WhatsApp', ads: 'Iklan', portfolio: 'Portofolio model', agency: 'Agensi CAS', models: 'Agensi Model', homeTitle: 'Obrolan Video Hot Gratis', homeSubtitle: 'Kenali Model-Model Menarik Kami!' },
  fa: { offline: 'مدل در حال حاضر در دسترس نیست', pleaseRead: 'لطفاً بخوانید', note: 'در زمان‌های شلوغ، مدل‌های ما ممکن است نتوانند به همه پیام‌ها پاسخ دهند. اگر پاسخی دریافت نکردید، لطفاً بعداً دوباره تلاش کنید. تلاش می‌کنیم در کوتاه‌ترین زمان مدل‌های بیشتری به مجموعه اضافه کنیم. وقت‌گذراندن شما در سایت، بدون هزینه اضافی و از طریق درآمد تبلیغات، از ما حمایت می‌کند و به گسترش جامعه مدل‌ها کمک می‌کند.', click: 'کلیک کنید', clickWhatsApp: 'واتساپ', ads: 'تبلیغات', portfolio: 'مجموعه مدل‌ها', agency: 'آژانس CAS', models: 'آژانس مدل', homeTitle: 'گفت‌وگوی ویدیویی داغ رایگان', homeSubtitle: 'با مدل‌های جذاب ما آشنا شوید!' },
};

export const offlineLabel: Record<LanguageId, string> = {
  en: 'Model Offline', ur: 'آف لائن', bn: 'অফলাইন', hi: 'ऑफ़लाइन', tr: 'Çevrimdışı',
  ar: 'غير متصلة', pa: 'ਆਫ਼ਲਾਈਨ', ps: 'آفلاین', id: 'Offline', fa: 'آفلاین',
};

export const whatsappLabel: Record<LanguageId, string> = {
  en: 'Click WhatsApp', ur: 'واٹس ایپ چیٹ', bn: 'হোয়াটসঅ্যাপ', hi: 'व्हाट्सऐप चैट', tr: 'WhatsApp’ta',
  ar: 'دردشة واتساب', pa: 'ਵਟਸਐਪ ਚੈਟ', ps: 'واټس‌اپ چټ', id: 'Chat WA', fa: 'چت واتساپ',
};

export const siteUi: Record<LanguageId, { loading: string; error: string; empty: string; photoMissing: string; backToTop: string; language: string; adSpace: string; openAd: string; openProfile: string }> = {
  en: { loading: 'Loading profiles…', error: 'Could not load profiles. Please try again soon.', empty: 'No profiles yet.', photoMissing: 'Photo unavailable', backToTop: 'Back to top', language: 'Language', adSpace: 'Advertisement', openAd: 'Open ad link', openProfile: 'Open link' },
  ur: { loading: 'پروفائل لوڈ ہو رہے ہیں…', error: 'پروفائل لوڈ نہیں ہو سکے۔ کچھ دیر بعد دوبارہ کوشش کریں۔', empty: 'ابھی کوئی پروفائل نہیں ہے۔', photoMissing: 'تصویر دستیاب نہیں', backToTop: 'اوپر جائیں', language: 'زبان', adSpace: 'اشتہار', openAd: 'اشتہار کا لنک کھولیں', openProfile: 'لنک کھولیں' },
  bn: { loading: 'প্রোফাইল লোড হচ্ছে…', error: 'প্রোফাইল লোড করা যায়নি। একটু পরে আবার চেষ্টা করুন।', empty: 'এখনও কোনো প্রোফাইল নেই।', photoMissing: 'ছবি পাওয়া যায়নি', backToTop: 'উপরে যান', language: 'ভাষা', adSpace: 'বিজ্ঞাপন', openAd: 'বিজ্ঞাপনের লিংক খুলুন', openProfile: 'লিংক খুলুন' },
  hi: { loading: 'प्रोफ़ाइल लोड हो रही हैं…', error: 'प्रोफ़ाइल लोड नहीं हो सकीं। कृपया थोड़ी देर बाद कोशिश करें।', empty: 'अभी कोई प्रोफ़ाइल नहीं है।', photoMissing: 'फ़ोटो उपलब्ध नहीं', backToTop: 'ऊपर जाएँ', language: 'भाषा', adSpace: 'विज्ञापन', openAd: 'विज्ञापन लिंक खोलें', openProfile: 'लिंक खोलें' },
  tr: { loading: 'Profiller yükleniyor…', error: 'Profiller yüklenemedi. Lütfen biraz sonra tekrar deneyin.', empty: 'Henüz profil yok.', photoMissing: 'Fotoğraf bulunamadı', backToTop: 'Sayfanın başına dön', language: 'Dil', adSpace: 'Reklam alanı', openAd: 'Reklam bağlantısını aç', openProfile: 'Bağlantıyı aç' },
  ar: { loading: 'جارٍ تحميل الملفات الشخصية…', error: 'تعذّر تحميل الملفات الشخصية. يُرجى المحاولة بعد قليل.', empty: 'لا توجد ملفات شخصية بعد.', photoMissing: 'الصورة غير متاحة', backToTop: 'العودة إلى الأعلى', language: 'اللغة', adSpace: 'إعلان', openAd: 'افتح رابط الإعلان', openProfile: 'افتح الرابط' },
  pa: { loading: 'ਪ੍ਰੋਫ਼ਾਈਲਾਂ ਲੋਡ ਹੋ ਰਹੀਆਂ ਹਨ…', error: 'ਪ੍ਰੋਫ਼ਾਈਲਾਂ ਲੋਡ ਨਹੀਂ ਹੋਈਆਂ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', empty: 'ਹਾਲੇ ਕੋਈ ਪ੍ਰੋਫ਼ਾਈਲ ਨਹੀਂ ਹੈ।', photoMissing: 'ਫ਼ੋਟੋ ਉਪਲਬਧ ਨਹੀਂ', backToTop: 'ਉੱਪਰ ਜਾਓ', language: 'ਭਾਸ਼ਾ', adSpace: 'ਇਸ਼ਤਿਹਾਰ', openAd: 'ਇਸ਼ਤਿਹਾਰ ਲਿੰਕ ਖੋਲ੍ਹੋ', openProfile: 'ਲਿੰਕ ਖੋਲ੍ਹੋ' },
  ps: { loading: 'پروفایلونه لوډ کېږي…', error: 'پروفایلونه لوډ نه شول. مهرباني وکړئ لږ وروسته بیا هڅه وکړئ.', empty: 'تر اوسه هېڅ پروفایل نشته.', photoMissing: 'انځور شتون نه لري', backToTop: 'سر ته بېرته لاړ شئ', language: 'ژبه', adSpace: 'اعلان', openAd: 'د اعلان لینک پرانیزئ', openProfile: 'لینک پرانیزئ' },
  id: { loading: 'Memuat profil…', error: 'Profil tidak dapat dimuat. Silakan coba lagi sebentar lagi.', empty: 'Belum ada profil.', photoMissing: 'Foto tidak tersedia', backToTop: 'Kembali ke atas', language: 'Bahasa', adSpace: 'Iklan', openAd: 'Buka tautan iklan', openProfile: 'Buka tautan' },
  fa: { loading: 'در حال بارگذاری نمایه‌ها…', error: 'بارگذاری نمایه‌ها انجام نشد. لطفاً کمی بعد دوباره تلاش کنید.', empty: 'هنوز نمایه‌ای وجود ندارد.', photoMissing: 'تصویر در دسترس نیست', backToTop: 'بازگشت به بالا', language: 'زبان', adSpace: 'تبلیغ', openAd: 'باز کردن پیوند تبلیغ', openProfile: 'باز کردن پیوند' },
};

export const pageUi: Record<LanguageId, {
  home: string; allProfiles: string; hours: string; messageWa: string; openLink: string;
  cashNote: string; noProfiles: string; cities: string; otherCities: string; viewProfile: string;
}> = {
  en: { home: 'Home', allProfiles: 'All profiles', hours: 'Hours', messageWa: 'Message on WhatsApp', openLink: 'Open profile', cashNote: 'Free video chat supported by ads.', noProfiles: 'No profiles listed here yet.', cities: 'Cities', otherCities: 'Other cities', viewProfile: 'View profile' },
  ur: { home: 'ہوم', allProfiles: 'تمام پروفائلز', hours: 'اوقات', messageWa: 'واٹس ایپ پر پیغام بھیجیں', openLink: 'پروفائل کھولیں', cashNote: 'اشتہارات کے تعاون سے مفت ویڈیو چیٹ۔', noProfiles: 'یہاں ابھی کوئی پروفائل نہیں۔', cities: 'شہر', otherCities: 'دوسرے شہر', viewProfile: 'پروفائل دیکھیں' },
  bn: { home: 'হোম', allProfiles: 'সব প্রোফাইল', hours: 'সময়', messageWa: 'হোয়াটসঅ্যাপে লিখুন', openLink: 'প্রোফাইল খুলুন', cashNote: 'বিজ্ঞাপনের সহায়তায় বিনামূল্যে ভিডিও চ্যাট।', noProfiles: 'এখানে এখনো কোনো প্রোফাইল নেই।', cities: 'শহর', otherCities: 'অন্য শহর', viewProfile: 'প্রোফাইল দেখুন' },
  hi: { home: 'होम', allProfiles: 'सभी प्रोफ़ाइल', hours: 'समय', messageWa: 'WhatsApp पर लिखें', openLink: 'प्रोफ़ाइल खोलें', cashNote: 'विज्ञापनों से समर्थित मुफ़्त वीडियो चैट।', noProfiles: 'यहाँ अभी कोई प्रोफ़ाइल नहीं है।', cities: 'शहर', otherCities: 'अन्य शहर', viewProfile: 'प्रोफ़ाइल देखें' },
  tr: { home: 'Ana sayfa', allProfiles: 'Tüm profiller', hours: 'Saatler', messageWa: 'WhatsApp\'tan yaz', openLink: 'Profili aç', cashNote: 'Reklamlarla desteklenen ücretsiz görüntülü sohbet.', noProfiles: 'Burada henüz profil yok.', cities: 'Şehirler', otherCities: 'Diğer şehirler', viewProfile: 'Profili gör' },
  ar: { home: 'الرئيسية', allProfiles: 'كل الملفات', hours: 'الساعات', messageWa: 'راسل على واتساب', openLink: 'افتح الملف', cashNote: 'دردشة فيديو مجانية بدعم من الإعلانات.', noProfiles: 'لا توجد ملفات هنا بعد.', cities: 'المدن', otherCities: 'مدن أخرى', viewProfile: 'عرض الملف' },
  pa: { home: 'ਹੋਮ', allProfiles: 'ਸਾਰੀਆਂ ਪ੍ਰੋਫ਼ਾਈਲਾਂ', hours: 'ਸਮਾਂ', messageWa: 'ਵਟਸਐਪ ’ਤੇ ਲਿਖੋ', openLink: 'ਪ੍ਰੋਫ਼ਾਈਲ ਖੋਲ੍ਹੋ', cashNote: 'ਇਸ਼ਤਿਹਾਰਾਂ ਨਾਲ ਸਮਰਥਿਤ ਮੁਫ਼ਤ ਵੀਡੀਓ ਚੈਟ।', noProfiles: 'ਇੱਥੇ ਹਾਲੇ ਕੋਈ ਪ੍ਰੋਫ਼ਾਈਲ ਨਹੀਂ।', cities: 'ਸ਼ਹਿਰ', otherCities: 'ਹੋਰ ਸ਼ਹਿਰ', viewProfile: 'ਪ੍ਰੋਫ਼ਾਈਲ ਵੇਖੋ' },
  ps: { home: 'کور', allProfiles: 'ټول پروفایلونه', hours: 'وختونه', messageWa: 'پر واټس‌اپ پیغام', openLink: 'پروفایل پرانیزئ', cashNote: 'د اعلانونو په ملاتړ وړیا ویډیو خبرې.', noProfiles: 'دلته تر اوسه پروفایل نشته.', cities: 'ښارونه', otherCities: 'نور ښارونه', viewProfile: 'پروفایل وګورئ' },
  id: { home: 'Beranda', allProfiles: 'Semua profil', hours: 'Jam', messageWa: 'Kirim WhatsApp', openLink: 'Buka profil', cashNote: 'Obrolan video gratis yang didukung iklan.', noProfiles: 'Belum ada profil di sini.', cities: 'Kota', otherCities: 'Kota lain', viewProfile: 'Lihat profil' },
  fa: { home: 'خانه', allProfiles: 'همه نمایه‌ها', hours: 'ساعت‌ها', messageWa: 'پیام در واتساپ', openLink: 'باز کردن نمایه', cashNote: 'گفت‌وگوی ویدیویی رایگان با پشتیبانی تبلیغات.', noProfiles: 'هنوز نمایه‌ای اینجا نیست.', cities: 'شهرها', otherCities: 'شهرهای دیگر', viewProfile: 'دیدن نمایه' },
};

export const uiText = (lang: LanguageId, key: keyof typeof pageUi['en']): string =>
  pageUi[lang]?.[key] ?? pageUi.en[key];
