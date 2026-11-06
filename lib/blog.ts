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
  {"slug":"en/prepare-for-a-video-chat","language":"en","title":"Before You Start a Video Chat: A Simple Checklist","excerpt":"A practical checklist for camera, microphone, lighting, connection and privacy when you continue a conversation on a video-call service.","image":"/blog-assets/call-v3-1200.webp","imageAlt":"A woman waving to her laptop camera at a bright desk","sections":[{"heading":"Check where the profile link takes you","body":"A profile directory and a video-call service are not necessarily the same thing. Before continuing, read the button label and check the destination address. This site displays profiles and their listed contact options; calls take place through the linked service when that service supports them. If a destination looks unfamiliar, close it and do not enter account details."},{"heading":"Test your camera and microphone","body":"Open the service you plan to use and check its camera and microphone permissions before a call. Select the correct devices, then make a short test if the app offers one. If you do not want to be seen, keep the camera off. Permission can usually be changed later in the browser or phone settings."},{"heading":"Make the picture and sound clearer","body":"Face a light source instead of sitting with a bright window behind you. Place the phone on a stable surface and use headphones if nearby sound causes echo. Close other apps that are using the camera, microphone or network. A quieter room often helps more than changing several settings at once."},{"heading":"Protect your space and personal details","body":"Look at the camera frame for documents, addresses or other people who have not agreed to appear. Avoid sharing passwords, verification codes, financial information or your exact location in a first conversation. You can end the call or decline a request to switch apps at any time."}],"sources":[{"label":"Google Android Help: Change app permissions on your Android phone","url":"https://support.google.com/android/answer/9431959?hl=en"}]},
  {"slug":"en/contact-a-profile-safely","language":"en","title":"How to Contact an Online Profile Safely","excerpt":"Check the destination, keep personal information private and use clear boundaries when contacting someone through an online profile.","image":"/blog-assets/profile-v3-1200.webp","imageAlt":"Hands composing a message on a smartphone","sections":[{"heading":"Check the contact destination first","body":"Profile pages can link to messaging apps or other services. Before opening a link, check that its address and app name are what you expect. Do not install an unknown app or sign in through a page that appeared unexpectedly. If the link does not match the contact option, go back to the profile."},{"heading":"Share only what the conversation needs","body":"A public username or profile photo may already reveal personal details. Avoid sending your home address, identity documents, payment details, passwords or one-time codes. Be cautious if a new contact quickly asks for money or urgent help. You can keep the conversation on the service where it started."},{"heading":"Set the pace and respect boundaries","body":"Start with a brief, polite message and allow time for a reply. Ask before calling, sharing photos or moving to another app. If someone declines or stops responding, do not keep sending messages. You can also end a conversation that makes you uncomfortable."},{"heading":"Use the linked service's safety controls","body":"Privacy, blocking and reporting features belong to the messaging or calling service you use. Find its official help page if you need to report unwanted contact. This profile site does not control messages or calls after you leave for another service."}],"sources":[{"label":"FTC: How to recognize and avoid phishing scams","url":"https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams"}]},
  {"slug":"en/mobile-video-call-troubleshooting","language":"en","title":"Mobile Video Calls Buffering? Try These Basic Fixes","excerpt":"Simple steps to troubleshoot a choppy mobile video call, from checking the connection to reviewing app permissions and data settings.","image":"/blog-assets/router-v3-1200.webp","imageAlt":"A white Wi-Fi router with two antennas on a dark table","sections":[{"heading":"Check whether the connection is stable","body":"Move closer to your Wi-Fi router or try a different trusted network. On mobile data, check signal strength and whether your data plan is active. A speed test is only a momentary snapshot; if the connection keeps changing, video quality may change too."},{"heading":"Reduce competing network use","body":"Pause large downloads, app updates and other video streams while you test the call. If several people share the same connection, ask whether they can pause bandwidth-heavy activity for a few minutes. Restarting the router may help if other devices also have trouble."},{"heading":"Review the app and phone settings","body":"Close and reopen the calling app, then check for an update from the official app store. Confirm the app has camera and microphone permission. Battery-saver or data-saver settings can limit background activity; review them if the app disconnects when you switch screens."},{"heading":"Protect your mobile data","body":"Video data use varies by calling service, video quality, call length and network conditions, so there is no single reliable amount for every call. Check your phone's per-app data usage and your carrier's account page. Use Wi-Fi when convenient and turn off video if you only need audio."}],"sources":[{"label":"Google Android Help: Control data usage","url":"https://support.google.com/android/answer/9654714?hl=en"}]},
{
  "slug": "en/online-chat-privacy-checklist",
  "language": "en",
  "title": "Online Chat Privacy: A Practical Checklist",
  "excerpt": "Check what your profile reveals, review camera and microphone access, and protect personal details before starting an online conversation.",
  "image": "/blog-assets/curtains-v3-1200.webp",
  "imageAlt": "Green curtains shielding a room beside a bright window",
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
  "image": "/blog-assets/cafe-v3-1200.webp",
  "imageAlt": "Two people listening and talking across a cafe table",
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
  "image": "/blog-assets/security-v3-1200.webp",
  "imageAlt": "An open combination padlock and keys on a computer keyboard",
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
    image: "/blog-assets/conversation-v3-1200.webp",
    imageAlt: "کھلی نوٹ بک کے اوپر ہاتھوں میں پکڑا ہوا فون",
    title: 'واٹس ایپ پر پہلی گفتگو کیسے شروع کریں؟',
    excerpt: 'ایک سادہ، واضح اور باادب پیغام سے بات شروع کریں اور دوسرے شخص کے وقت اور حدود کا خیال رکھیں۔',
    sections: [
      { heading: 'مختصر سلام اور اپنا مقصد بتائیں', body: 'پہلا پیغام مختصر رکھیں۔ سلام کے بعد اپنا تعارف یا پیغام بھیجنے کی وجہ ایک دو جملوں میں بتا دیں۔ واضح اور مہذب بات چیت سے دوسرے شخص کو جواب دینے کا بہتر موقع ملتا ہے۔' },
      { heading: 'جواب کے لیے مناسب وقت دیں', body: 'ہر شخص ہر وقت آن لائن نہیں ہوتا۔ اگر فوراً جواب نہ آئے تو بار بار پیغام بھیجنے کے بجائے کچھ وقت انتظار کریں اور ضرورت ہو تو بعد میں دوبارہ کوشش کریں۔ گفتگو ہمیشہ باہمی رضامندی اور احترام کے ساتھ جاری رکھیں۔' },
    ],
  },
  {
    slug: 'online-chat-privacy-pakistan',
    image: "/blog-assets/privacy-v3-1200.webp",
    imageAlt: "ہاتھ میں پکڑے فون کی لاک اسکرین",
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
    image: "/blog-assets/notebook-v3-1200.webp",
    imageAlt: "لکڑی کی میز پر نوٹ بک، قلم اور کافی",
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
    image: "/blog-assets/keys-v3-1200.webp",
    imageAlt: "دروازے کے تالے میں لٹکی ہوئی چابیاں",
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
    image: "/blog-assets/scam-v3-1200.webp",
    imageAlt: "لکڑی کے حروف میں لکھا ہوا PHISHING",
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
    title: 'ویڈیو کال کے دوران موبائل ڈیٹا کیسے بچائیں؟',
    excerpt: 'ویڈیو کال میں ڈیٹا استعمال کرنے والی سیٹنگز دیکھیں، غیر ضروری ڈاؤن لوڈ روکیں اور اپنے موبائل پیکج کو سمجھداری سے استعمال کریں۔',
    image: "/blog-assets/data-v3-1200.webp",
    imageAlt: "شہر کی سڑک پر انٹرنیٹ رفتار دکھاتا فون",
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
  {"slug":"profile-se-raabta-safety-guide","language":"ur","title":"آن لائن پروفائل سے رابطہ کرنے سے پہلے یہ باتیں دیکھیں","excerpt":"لنک کی منزل چیک کریں، ذاتی معلومات محفوظ رکھیں اور رابطے کے دوران اپنی حدود واضح کریں۔","image":"/blog-assets/check-v3-1200.webp","imageAlt":"خالی کارڈ، نوٹ بک اور قلم کے ساتھ رکھا ہوا عدسہ","sections":[{"heading":"رابطے کے لنک کی منزل دیکھیں","body":"پروفائل پر دیا گیا بٹن کسی میسجنگ ایپ یا دوسری ویب سائٹ پر لے جا سکتا ہے۔ کھولنے سے پہلے ایپ یا ویب پتے کو دیکھیں۔ اگر لنک غیر متوقع لگے تو واپس آ جائیں، کوئی نامعلوم ایپ انسٹال نہ کریں اور اپنا پاس ورڈ درج نہ کریں۔"},{"heading":"ضرورت سے زیادہ ذاتی معلومات نہ بھیجیں","body":"گھر کا مکمل پتہ، شناختی دستاویز، بینک معلومات، پاس ورڈ یا ایک بار استعمال ہونے والا کوڈ چیٹ میں نہ بھیجیں۔ اگر کوئی نیا رابطہ فوراً رقم یا خفیہ معلومات مانگے تو رک کر تصدیق کریں۔ آپ گفتگو اسی سروس پر جاری رکھ سکتے ہیں جہاں بات شروع ہوئی۔"},{"heading":"پہلے پوچھیں اور جواب کا احترام کریں","body":"مختصر اور شائستہ پیغام سے آغاز کریں، پھر جواب کے لیے وقت دیں۔ کال کرنے، تصویر بھیجنے یا کسی دوسری ایپ پر جانے سے پہلے پوچھیں۔ اگر دوسرا شخص انکار کرے یا جواب نہ دے تو بار بار پیغام نہ بھیجیں۔"},{"heading":"حفاظتی سہولتیں متعلقہ ایپ میں استعمال کریں","body":"بلاک اور رپورٹ کے اختیارات اس میسجنگ یا کالنگ سروس میں ہوتے ہیں جسے آپ استعمال کر رہے ہیں۔ یہ ویب سائٹ پروفائل اور رابطے کا راستہ دکھاتی ہے؛ دوسری سروس پر جانے کے بعد وہاں کی گفتگو اس ویب سائٹ کے کنٹرول میں نہیں رہتی۔"}],"sources":[{"label":"FTC: فشنگ پیغامات پہچاننے اور ان سے بچنے کی رہنمائی","url":"https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams"}]},
  {"slug":"mobile-video-chat-troubleshooting","language":"ur","title":"موبائل پر ویڈیو کال رک رہی ہو تو یہ آسان حل آزمائیں","excerpt":"کمزور کنکشن، ڈیٹا سیور، ایپ کی اجازت اور بیک گراؤنڈ ڈاؤن لوڈ چیک کر کے ویڈیو کال کا مسئلہ تلاش کریں۔","image":"/blog-assets/audio-v3-1200.webp","imageAlt":"میز پر لیپ ٹاپ، ہیڈفون اور مائیکروفون","sections":[{"heading":"انٹرنیٹ کنکشن چیک کریں","body":"اگر Wi-Fi استعمال کر رہے ہیں تو روٹر کے قریب جائیں یا کسی دوسرے قابل اعتماد نیٹ ورک پر آزمائیں۔ موبائل ڈیٹا پر سگنل اور دستیاب پیکج دیکھیں۔ کبھی رفتار اچھی اور کبھی کم ہو تو ویڈیو کا معیار بھی بدل سکتا ہے۔"},{"heading":"دوسری سرگرمیاں عارضی طور پر روکیں","body":"بڑی فائل ڈاؤن لوڈ، ایپ اپ ڈیٹ اور دوسری ویڈیو اسٹریم چند منٹ کے لیے روک دیں۔ مشترکہ Wi-Fi پر دوسرے آلات بھی کنکشن استعمال کر رہے ہوں تو ان کا استعمال چیک کریں۔ اگر کئی آلات پر مسئلہ ہو تو روٹر دوبارہ چلانے سے مدد مل سکتی ہے۔"},{"heading":"ایپ اور فون کی اجازتیں دیکھیں","body":"کالنگ ایپ بند کر کے دوبارہ کھولیں اور آفیشل ایپ اسٹور میں اس کی اپ ڈیٹ دیکھیں۔ کیمرہ اور مائیکروفون کی اجازت درست ہونی چاہیے۔ اگر اسکرین بدلنے پر کال منقطع ہو تو بیٹری سیور یا ڈیٹا سیور کی پابندی بھی چیک کریں۔"},{"heading":"موبائل ڈیٹا خرچ پر نظر رکھیں","body":"ویڈیو کال میں ڈیٹا کا استعمال ایپ، ویڈیو کے معیار اور کال کے دورانیے کے لحاظ سے مختلف ہوتا ہے۔ اپنے فون کی فی ایپ ڈیٹا رپورٹ اور موبائل نیٹ ورک کی آفیشل ایپ میں باقی ڈیٹا دیکھیں۔ جہاں ممکن ہو Wi-Fi استعمال کریں یا ضرورت نہ ہو تو ویڈیو بند کر دیں۔"}],"sources":[{"label":"Google Android Help: ڈیٹا کے استعمال کو کنٹرول کریں","url":"https://support.google.com/android/answer/9654714?hl=ur"}]}
];

export function findBlogPost(slug: string | undefined) {
  return blogPosts.find(post => post.slug === slug);
}
