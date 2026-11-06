export type BlogPost = {
  language?: 'ur' | 'en';
  slug: string;
  title: string;
  excerpt: string;
  image?: string;
  imageAlt?: string;
  sections: { heading: string; body: string }[];
  sources?: { label: string; url: string }[];
};

export const blogPosts: BlogPost[] = [
{
  "slug": "en/online-chat-privacy-checklist",
  "language": "en",
  "title": "Online Chat Privacy: A Practical Checklist",
  "excerpt": "Check what your profile reveals, review camera and microphone access, and protect personal details before starting an online conversation.",
  "image": "/blog-assets/privacy.webp",
  "imageAlt": "A padlock inside a shield illustrating private online conversations",
  "sections": [
    {
      "heading": "Start with what other people can see",
      "body": "Before your first conversation, open your public profile or ask someone you trust to check it. A display name, profile picture and biography can reveal more together than you intended. Consider whether your photo shows a workplace badge, house number or document. Keep your home address, daily schedule and identity documents out of a public profile. Share only what is useful for the conversation."
    },
    {
      "heading": "Review access before a voice or video call",
      "body": "If you move to a service that offers calls, check its camera and microphone permissions. Use a background that does not reveal private paperwork or other people without their agreement. Close unrelated windows before sharing your screen, and choose a specific window where that option is available. A call does not require showing the whole room or your entire desktop."
    },
    {
      "heading": "Keep passwords and verification codes out of chat",
      "body": "Never send a password, recovery code or one-time sign-in code to someone in a conversation. A request that appears to come from support can still be impersonation. If a message says your account needs attention, open the service through its official app or a known address and check there. Avoid signing in through unexpected message links."
    },
    {
      "heading": "Treat moving to another app as a fresh decision",
      "body": "A link can take you to a different service with different privacy settings. Before continuing, check the destination and review what your profile reveals there. You can decline a request to switch apps, share a phone number or turn on your camera. Agreeing to one conversation does not mean agreeing to every later request."
    },
    {
      "heading": "Have an exit plan",
      "body": "Find the service’s block and report controls before you need them. If someone keeps pushing your boundaries, stop replying and use those controls. Keep a record of suspicious messages when appropriate, but do not post another person’s private information publicly. Revisit your privacy settings after changing devices or adding a new account."
    }
  ],
  "sources": [
    {
      "label": "FTC: Recognizing phishing messages",
      "url": "https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams"
    },
    {
      "label": "FBI: Online safety tips for adults",
      "url": "https://www.fbi.gov/how-we-can-help-you/online-safety/stay-safe-online-simple-tips-for-adults"
    }
  ]
},
{
  "slug": "en/start-a-respectful-online-conversation",
  "language": "en",
  "title": "How to Start a Respectful Online Conversation",
  "excerpt": "Write a clear first message, respect response times and boundaries, and recognize when to pause or leave an online conversation.",
  "image": "/blog-assets/conversation.webp",
  "imageAlt": "Two message bubbles on a phone illustrating a simple first conversation",
  "sections": [
    {
      "heading": "Send one clear, low-pressure introduction",
      "body": "A useful first message says hello and gives a small amount of context. For example: “Hi, I saw your comment about photography. What do you enjoy taking pictures of?” Choose something the other person has openly shared. Avoid questions about their exact location, private life or contact details before you have established a comfortable conversation."
    },
    {
      "heading": "Leave space for an answer",
      "body": "People read messages at different times. A delayed response does not tell you why someone is unavailable, and repeated messages can feel demanding. Send your introduction, then give the other person time. If you follow up later, keep it brief. When someone says they are not interested, acknowledge it and stop contacting them."
    },
    {
      "heading": "Ask before changing the format",
      "body": "Moving from text to a call, sending a photo or switching to another app changes the interaction. Ask first and make it easy to decline. A simple “Would you prefer to keep chatting here?” gives the other person a choice. Do not assume that sharing a profile means permission for unsolicited calls, recordings or screenshots shared with others."
    },
    {
      "heading": "Notice pressure and unexpected requests",
      "body": "Pause if a new contact urgently asks for money, sign-in codes or sensitive information. A friendly tone or familiar-looking photo does not establish someone’s identity. Unexpected links and attachments deserve caution. If a message claims to represent an organization, confirm it through a contact method you find independently instead of using the details in that message."
    },
    {
      "heading": "End the conversation clearly",
      "body": "You can leave politely without providing a detailed explanation: “Thanks for chatting; I’m signing off now.” You can also leave immediately if the conversation feels uncomfortable. Use the app’s block or report tools for persistent unwanted contact. A good conversation depends on both people choosing to take part, not on persuading someone to stay."
    }
  ],
  "sources": [
    {
      "label": "FTC: Recognizing spam text messages",
      "url": "https://consumer.ftc.gov/articles/how-recognize-and-report-spam-text-messages"
    },
    {
      "label": "FBI: Spoofing and phishing",
      "url": "https://www.fbi.gov/how-we-can-help-you/common-frauds-and-scams/spoofing-and-phishing"
    }
  ]
},
{
  "slug": "en/protect-your-messaging-accounts",
  "language": "en",
  "title": "How to Protect Your Messaging Accounts",
  "excerpt": "Use unique passwords, enable extra sign-in protection, review connected devices and prepare recovery options for your messaging accounts.",
  "image": "/blog-assets/account-security.webp",
  "imageAlt": "A golden padlock and shield beside a mobile phone representing account security",
  "sections": [
    {
      "heading": "Use a different password for every account",
      "body": "Where a service uses passwords, choose a long, unique one instead of reusing a password from another account. A password manager can generate and store distinct passwords so you do not have to memorize them all. Protect the manager itself with a strong main password and additional sign-in protection where available. Never keep a password in a chat conversation."
    },
    {
      "heading": "Turn on additional sign-in protection",
      "body": "Look in the service’s security settings for multifactor authentication, two-step verification or passkeys. The available options vary by app. Follow the service’s setup instructions and store any backup codes somewhere private and accessible to you. An unexpected request to approve a login is a reason to investigate, not something to accept simply to dismiss the notification."
    },
    {
      "heading": "Check connected devices and active sessions",
      "body": "Review the devices or sessions that are signed in to your account. Sign out of entries you do not recognize using the official app or website, and investigate any unexplained activity. On a shared computer, avoid saving credentials and sign out when you finish. A screen lock and current software updates also help protect the device that holds your conversations."
    },
    {
      "heading": "Keep recovery options usable",
      "body": "Make sure your recovery email or phone number still belongs to you. Protect the recovery email account as carefully as your messaging account, because it may be used to reset access. Before replacing a phone, review how your service handles account recovery and authentication. Do not wait until the old device is unavailable to find out what you need."
    },
    {
      "heading": "Respond through official recovery channels",
      "body": "If you suspect a takeover, open the service’s official recovery instructions from a known address or its app. Secure the account and recovery email, review active sessions and tell contacts if someone has sent messages in your name. Do not pay strangers who promise to recover an account, and do not send them passwords or recovery codes. The exact recovery process depends on the service."
    }
  ],
  "sources": [
    {
      "label": "NIST: Creating a good password",
      "url": "https://www.nist.gov/cybersecurity-and-privacy/how-do-i-create-good-password"
    },
    {
      "label": "FBI: Online safety tips for adults",
      "url": "https://www.fbi.gov/how-we-can-help-you/online-safety/stay-safe-online-simple-tips-for-adults"
    }
  ]
},
  {
    slug: 'whatsapp-par-pehli-guftagu',
    image: '/images/blog/first-chat.webp',
    imageAlt: 'موبائل فون پر دو پیغامات کے ذریعے گفتگو کی عکاسی',
    title: 'واٹس ایپ پر پہلی گفتگو کیسے شروع کریں؟',
    excerpt: 'ایک سادہ، واضح اور باادب پیغام سے بات شروع کریں اور دوسرے شخص کے وقت اور حدود کا خیال رکھیں۔',
    sections: [
      { heading: 'مختصر سلام اور اپنا مقصد بتائیں', body: 'پہلا پیغام مختصر رکھیں۔ سلام کے بعد اپنا تعارف یا پیغام بھیجنے کی وجہ ایک دو جملوں میں بتا دیں۔ واضح اور مہذب بات چیت سے دوسرے شخص کو جواب دینے کا بہتر موقع ملتا ہے۔' },
      { heading: 'جواب کے لیے مناسب وقت دیں', body: 'ہر شخص ہر وقت آن لائن نہیں ہوتا۔ اگر فوراً جواب نہ آئے تو بار بار پیغام بھیجنے کے بجائے کچھ وقت انتظار کریں اور ضرورت ہو تو بعد میں دوبارہ کوشش کریں۔ گفتگو ہمیشہ باہمی رضامندی اور احترام کے ساتھ جاری رکھیں۔' },
    ],
  },
  {
    slug: 'online-chat-privacy-pakistan',
    image: '/images/blog/chat-privacy.webp',
    imageAlt: 'تالے اور حفاظتی شیلڈ کے ساتھ آن لائن رازداری کی عکاسی',
    title: 'آن لائن گفتگو میں اپنی پرائیویسی کیسے محفوظ رکھیں؟',
    excerpt: 'پاکستان میں آن لائن رابطے کے دوران ذاتی معلومات اور اکاؤنٹس کی حفاظت کے لیے چند آسان عادتیں۔',
    sections: [
      { heading: 'حساس معلومات شیئر نہ کریں', body: 'اپنا پاس ورڈ، تصدیقی کوڈ، بینک کی تفصیل، گھر کا پتا یا شناختی دستاویز کسی چیٹ میں نہ بھیجیں۔ کوئی بھی شخص اگر ایسی معلومات یا فوری ادائیگی کا مطالبہ کرے تو پہلے رک کر تصدیق کریں۔' },
      { heading: 'بیرونی لنکس سوچ سمجھ کر کھولیں', body: 'پروفائل کا رابطہ بٹن واٹس ایپ یا کسی دوسری ویب سائٹ پر لے جا سکتا ہے۔ کھلنے والے پتے کو دیکھیں اور صرف اسی صورت آگے بڑھیں جب آپ اس سروس پر جانے میں مطمئن ہوں۔ بیرونی سروس کے اکاؤنٹ اور رازداری کے اصول اس کے اپنے ہوتے ہیں۔' },
      { heading: 'اپنی حدود کا خیال رکھیں', body: 'اگر کسی گفتگو یا درخواست سے آپ بے آرام ہوں تو جواب دینا یا آگے بات جاری رکھنا ضروری نہیں۔ اپنی سہولت کے مطابق گفتگو روک دیں اور کسی دباؤ میں ذاتی معلومات نہ دیں۔' },
    ],
  },
  {
    slug: 'profile-card-se-raabta',
    image: '/images/blog/profile-contact.webp',
    imageAlt: 'پروفائل کارڈ پر پیغام اور بیرونی رابطے کے بٹنوں کی عکاسی',
    title: 'پروفائل کارڈ سے رابطہ کرنے سے پہلے کیا جانیں؟',
    excerpt: 'پروفائل کارڈ، واٹس ایپ بٹن اور بیرونی رابطے کے بارے میں مختصر رہنمائی۔',
    sections: [
      { heading: 'کارڈ پر موجود رابطہ بٹن دیکھیں', body: 'ہر پروفائل کارڈ پر رابطے کا طریقہ دکھایا جاتا ہے۔ واٹس ایپ کا بٹن دبانے سے آپ واٹس ایپ پر جا سکتے ہیں؛ کسی ویب پتے کا بٹن آپ کو متعلقہ بیرونی سائٹ پر لے جا سکتا ہے۔' },
      { heading: 'جواب کا وقت مختلف ہو سکتا ہے', body: 'مصروف اوقات میں ہر پیغام کا فوری جواب ملنا ممکن نہیں ہوتا۔ جواب نہ آئے تو کچھ دیر بعد دوبارہ کوشش کریں۔ رابطہ کرنے سے پہلے یہ بھی یاد رکھیں کہ پروفائل کارڈ کی دستیابی اور بیرونی رابطے کی سروس الگ چیزیں ہیں۔' },
    ],
  },
  {
    slug: 'whatsapp-account-security-guide-pakistan',
    title: 'پاکستان میں واٹس ایپ اکاؤنٹ محفوظ رکھنے کے آسان طریقے',
    excerpt: 'دو مرحلوں کی تصدیق، لنکڈ ڈیوائسز کا جائزہ، اور تصدیقی کوڈ کی حفاظت سے اپنے اکاؤنٹ کے خطرات کم کریں۔',
    image: '/images/blog/chat-privacy.webp',
    imageAlt: 'تالے اور حفاظتی شیلڈ کے ساتھ آن لائن رازداری کی عکاسی',
    sections: [
      { heading: 'دو مرحلوں کی تصدیق فعال کریں', body: 'واٹس ایپ کی ترتیبات میں اکاؤنٹ کے سکیورٹی اختیارات کھول کر دو مرحلوں کی تصدیق کے لیے اپنا خفیہ PIN بنائیں۔ ایسا PIN منتخب کریں جو دوسروں کے لیے اندازہ لگانا مشکل ہو، اسے کسی چیٹ میں نہ بھیجیں اور اگر ای میل بازیابی کا آپشن دیا جائے تو ایسا ای میل استعمال کریں جس تک صرف آپ کی رسائی ہو۔' },
      { heading: 'تصدیقی کوڈ کسی کو نہ بتائیں', body: 'اکاؤنٹ کو نئے فون پر فعال کرتے وقت آنے والا SMS کوڈ صرف آپ کے لیے ہوتا ہے۔ کوئی جاننے والا، ایجنٹ یا مددگار بن کر بھی یہ کوڈ مانگے تو شیئر نہ کریں۔ اچانک کوڈ آنے کا مطلب ہو سکتا ہے کہ کوئی آپ کے نمبر سے رجسٹریشن کی کوشش کر رہا ہے۔' },
      { heading: 'لنکڈ ڈیوائسز دیکھتے رہیں', body: 'وقتاً فوقتاً لنکڈ ڈیوائسز کی فہرست دیکھیں۔ کوئی ایسا کمپیوٹر یا براؤزر نظر آئے جسے آپ نہیں پہچانتے تو اس سے لاگ آؤٹ کریں۔ فون پر اسکرین لاک اور سافٹ ویئر اپ ڈیٹس بھی فعال رکھیں تاکہ کسی دوسرے شخص کے ہاتھ میں فون جانے سے اکاؤنٹ فوراً نہ کھلے۔' },
      { heading: 'اکاؤنٹ واپس حاصل کرنے کے لیے تیار رہیں', body: 'اپنے موبائل نمبر اور متعلقہ ای میل تک رسائی قائم رکھیں۔ اگر اکاؤنٹ اچانک بند ہو جائے تو ایپ کے اندر فراہم کردہ سرکاری بحالی کے مراحل استعمال کریں؛ کسی اجنبی کو PIN، پاس ورڈ یا ادائیگی نہ دیں جو اکاؤنٹ واپس دلانے کا وعدہ کرے۔' },
    ],
    sources: [
      { label: 'WhatsApp: two-step verification', url: 'https://faq.whatsapp.com/1278661612895630' },
      { label: 'WhatsApp: linked devices', url: 'https://faq.whatsapp.com/1428782138011916' },
    ],
  },
  {
    slug: 'online-scam-messages-pakistan',
    title: 'پاکستان میں جعلی انعام اور بینک پیغامات کو کیسے پہچانیں؟',
    excerpt: 'فوری کارروائی، غیر متوقع انعام اور مشکوک لنک جیسے اشاروں پر غور کریں، پھر اپنے بینک سے خود تصدیق کریں۔',
    image: '/images/blog/chat-privacy.webp',
    imageAlt: 'تالے اور حفاظتی شیلڈ کے ساتھ آن لائن رازداری کی عکاسی',
    sections: [
      { heading: 'جلدی کرنے کا دباؤ خطرے کی علامت ہو سکتا ہے', body: 'جعلی پیغام اکثر کہتا ہے کہ اکاؤنٹ ابھی بند ہو جائے گا، انعام چند منٹ میں ختم ہو جائے گا یا رقم فوراً بھیجنا ضروری ہے۔ اس دباؤ میں لنک نہ کھولیں اور نہ ہی جواب دیں۔ رک کر پیغام کی الگ سے تصدیق کریں۔' },
      { heading: 'لنک اور بھیجنے والے کو خود جانچیں', body: 'ڈسپلے نام یا لوگو اصلی ہونے کی ضمانت نہیں۔ لنک کے پتے کو غور سے دیکھیں، مختصر یا غیر متعلقہ ویب پتے سے محتاط رہیں، اور کسی پیغام کے لنک کے بجائے بینک کی ایپ یا کارڈ پر درج سرکاری نمبر استعمال کریں۔' },
      { heading: 'OTP، PIN اور بینک تفصیل خفیہ رکھیں', body: 'ایک وقتی پاس کوڈ، کارڈ کا PIN، پاس ورڈ یا مکمل بینک تفصیل کسی چیٹ، کال یا فارم پر نہ دیں جس کی آپ نے خود تصدیق نہ کی ہو۔ بینک یا سرکاری ادارے کے نام سے آنے والی ہر درخواست پر فوراً اعتبار نہ کریں۔' },
      { heading: 'اگر معلومات دے چکے ہوں تو جلد کارروائی کریں', body: 'متعلقہ بینک سے اس کے سرکاری رابطے کے ذریعے فوراً بات کریں، ضرورت ہو تو کارڈ یا آن لائن رسائی بند کروائیں، اور پیغام، نمبر اور وقت کا ریکارڈ محفوظ رکھیں۔ پاکستان میں متعلقہ سرکاری سائبر کرائم ادارے کی ہدایات بھی دیکھیں۔' },
    ],
    sources: [
      { label: 'State Bank of Pakistan advisory', url: 'https://www.sbp.org.pk/press/2022/Pr-24-Sep-2022.pdf' },
      { label: 'National Cyber Crime Investigation Agency: financial frauds', url: 'https://nccia.gov.pk/financial-frauds.php' },
    ],
  },
  {
    slug: 'mobile-data-saving-android-pakistan',
    title: 'موبائل ڈیٹا کم خرچ کرنے کے آسان طریقے',
    excerpt: 'ویڈیو کی کوالٹی، خودکار ڈاؤن لوڈز اور بیک گراؤنڈ استعمال دیکھ کر اپنے موبائل پیکج کو بہتر طریقے سے سنبھالیں۔',
    image: '/images/blog/chat-privacy.webp',
    imageAlt: 'تالے اور حفاظتی شیلڈ کے ساتھ آن لائن رازداری کی عکاسی',
    sections: [
      { heading: 'پہلے معلوم کریں ڈیٹا کہاں خرچ ہو رہا ہے', body: 'فون کی نیٹ ورک یا ڈیٹا سیٹنگز میں جا کر ایپ کے حساب سے استعمال دیکھیں۔ مینو کے نام Android فون کے ماڈل اور سافٹ ویئر کے مطابق مختلف ہو سکتے ہیں۔ اپنے ماہانہ پیکج کی مدت کے مطابق ڈیٹا وارننگ یا حد مقرر کریں۔' },
      { heading: 'ویڈیو اور خودکار ڈاؤن لوڈ پر نظر رکھیں', body: 'ویڈیو دیکھتے وقت دستیاب ہو تو کم ڈیٹا والی کوالٹی منتخب کریں۔ میسجنگ ایپس میں تصاویر اور ویڈیو کا خودکار ڈاؤن لوڈ صرف Wi-Fi پر رکھنے سے غیر ضروری خرچ کم ہو سکتا ہے۔ بڑی فائلیں، ایپ اپ ڈیٹس اور آف لائن مواد Wi-Fi دستیاب ہونے پر ڈاؤن لوڈ کریں۔' },
      { heading: 'بیک گراؤنڈ سرگرمی کم کریں', body: 'جو ایپس آپ کم استعمال کرتے ہیں ان کے بیک گراؤنڈ ڈیٹا کی اجازت دیکھیں۔ ضرورت کے مطابق محدود کریں، لیکن اہم میسجنگ یا سکیورٹی ایپس کی اطلاع بند کرنے سے پہلے سوچیں۔ موبائل ہاٹ اسپاٹ استعمال کریں تو اسے کام ختم ہونے کے بعد بند کر دیں۔' },
      { heading: 'اپنا پیکج اور فون کی معلومات ملائیں', body: 'موبائل آپریٹر کی ایپ میں دستیاب ڈیٹا اور فون کی سیٹنگز میں دکھائی گئی مقدار کبھی مختلف وقت پر اپ ڈیٹ ہو سکتی ہے۔ درست باقی بیلنس کے لیے اپنے نیٹ ورک کے سرکاری طریقے کو ترجیح دیں اور سفر یا کمزور سگنل میں ویڈیو خودکار چلنے سے روک دیں۔' },
    ],
    sources: [
      { label: 'Google Android Help: advanced network settings', url: 'https://support.google.com/android/answer/9654714?hl=en' },
    ],
  },
  {
    slug: 'student-study-routine-pakistan',
    title: 'پاکستانی طلبہ کے لیے حقیقت پسندانہ روزانہ مطالعے کا معمول',
    excerpt: 'مصروف دن، سفر اور گھر کے معمولات کے ساتھ چلنے والا لچکدار مطالعہ پلان بنائیں۔',
    image: '/images/blog/chat-privacy.webp',
    imageAlt: 'تالے اور حفاظتی شیلڈ کے ساتھ آن لائن رازداری کی عکاسی',
    sections: [
      { heading: 'دن کے تین اہم کام لکھیں', body: 'صبح یا پچھلی رات اگلے دن کے تین ضروری مطالعاتی کام لکھیں۔ ہر کام کو واضح رکھیں، جیسے ایک سبق کے نوٹس دہرانا یا چند مشقیں حل کرنا۔ لمبی فہرست بنانے کے بجائے اہم کام مکمل ہونے پر باقی وقت کے مطابق مزید شامل کریں۔' },
      { heading: 'وقت کو چھوٹے حصوں میں بانٹیں', body: 'اپنی توجہ اور گھریلو یا تعلیمی معمول کے مطابق مطالعے کے مختصر دورانیے رکھیں اور درمیان میں وقفہ لیں۔ ہر طالب علم کے لیے ایک ہی شیڈول ضروری نہیں؛ کالج، ٹیوشن، سفر، بجلی کی بندش یا گھر کی ذمہ داریوں کے مطابق وقت آگے پیچھے کیا جا سکتا ہے۔' },
      { heading: 'صرف پڑھنے کے بجائے یادداشت آزمائیں', body: 'کتاب بند کر کے اہم نکات اپنے الفاظ میں لکھیں، خود سے سوال کریں، یا پچھلے سوالات حل کریں۔ مشکل موضوع کو چھوٹے حصوں میں سمجھیں اور جو حصہ واضح نہ ہو اسے اگلے سیشن میں استاد یا ساتھی سے پوچھنے کے لیے نوٹ کر لیں۔' },
      { heading: 'ہفتے کے آخر میں اپنا پلان درست کریں', body: 'دیکھیں کون سے کام مکمل ہوئے اور کن میں زیادہ وقت لگا۔ رہ جانے والے کام کو حقیقت پسندانہ طور پر اگلے ہفتے میں بانٹیں۔ آرام، کھانا اور نیند بھی معمول کا حصہ ہیں؛ مسلسل بہت دیر تک پڑھنے کا وعدہ کر کے خود کو تھکانے سے گریز کریں۔' },
    ],
  },
  {
    slug: 'healthy-screen-bedtime-routine',
    title: 'رات کو سونے سے پہلے بہتر اسکرین عادتیں کیسے بنائیں؟',
    excerpt: 'ایک مستقل وقت، پرسکون اختتامی معمول اور فون کی کم خلل انداز سیٹنگز رات کو آرام کے لیے مددگار ہو سکتی ہیں۔',
    image: '/images/blog/chat-privacy.webp',
    imageAlt: 'تالے اور حفاظتی شیلڈ کے ساتھ آن لائن رازداری کی عکاسی',
    sections: [
      { heading: 'سونے سے پہلے اپنا وقت نرم رکھیں', body: 'روزانہ تقریباً ایک ہی وقت پر سونے اور جاگنے کی کوشش کریں۔ سونے سے پہلے کچھ دیر کے لیے فون ایک طرف رکھیں اور کوئی پرسکون سرگرمی چنیں، مثلاً کاغذی کتاب پڑھنا، اگلے دن کی مختصر فہرست بنانا یا ہلکی اسٹریچنگ۔' },
      { heading: 'اطلاعات اور اسکرین کی خلل اندازی کم کریں', body: 'سونے کے وقت غیر ضروری نوٹیفکیشن خاموش کریں، الارم پہلے سے لگا دیں اور فون کو بستر سے کچھ دور رکھیں۔ اگر اسکرین استعمال کرنی ضروری ہو تو روشنائی کم کریں اور ایسا مواد منتخب کریں جو آپ کو دیر تک مصروف یا ذہنی طور پر بے چین نہ رکھے۔' },
      { heading: 'رات کے معمول کو اپنی زندگی کے مطابق رکھیں', body: 'کام، پڑھائی، گھر اور سفر کی وجہ سے ہر شخص کا وقت مختلف ہو سکتا ہے۔ ایک چھوٹی سی عادت سے آغاز کریں اور اسے چند دن برقرار رکھیں۔ ایک رات معمول ٹوٹ جائے تو اگلے دن دوبارہ اپنے مناسب شیڈول پر آ جائیں۔' },
      { heading: 'مسئلہ مسلسل رہے تو مدد لیں', body: 'کبھی کبھار نیند میں خلل ہونا عام ہے، لیکن اگر نیند کا مسئلہ طویل عرصے تک جاری رہے یا روزمرہ زندگی متاثر ہو تو کسی مستند ڈاکٹر سے بات کریں۔ یہ عمومی معلومات ہیں اور طبی مشورے کا متبادل نہیں۔' },
    ],
    sources: [
      { label: 'NHS: how to fall asleep faster and sleep better', url: 'https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/how-to-fall-asleep-faster-and-sleep-better/' },
    ],
  },
];

export function findBlogPost(slug: string | undefined) {
  return blogPosts.find(post => post.slug === slug);
}
