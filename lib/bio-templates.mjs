export const names = ['Ayesha','Fatima','Zara','Mahnoor','Hira','Sana','Iqra','Nimra','Rabia','Sidra','Anam','Mehwish','Areeba','Bushra','Dua','Eman','Faiza','Gul','Hania','Iman','Javeria','Kainat','Laiba','Madiha','Mahira','Malaika','Mariam','Mehak','Momina','Naila','Nashit','Neha','Noor','Palwasha','Rida','Sadia','Saima','Sania','Sara','Sehar','Shazia','Sobia','Sumaira','Tania','Uzma','Wajiha','Yumna','Zainab','Zoya','Aleena','Amna','Anum','Aqsa','Arisha','Asma','Beenish','Farah','Hafsa','Komal'];

export const ages = [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29];

const desc = {
  en: {
    intro: ['I would call myself calm and easy to talk to.', 'I am the chatty type, silence bores me.', 'I like slow conversations more than quick ones.', 'I am curious and ask a lot of questions.', 'I laugh easily and I do not take things too seriously.', 'I am quiet at first, then I open up.', 'I enjoy meeting new people and hearing about their day.', 'I am warm and direct, no small talk games.'],
    more: ['I study in the mornings and I am free after that.', 'I spend most of my time near {city} centre.', 'I like music, long walks and coffee.', 'I am usually on my phone, so I answer fast.', 'I prefer voice notes over long texts.', 'I like hearing about where you are from.', 'I keep my circle small and my evenings quiet.', 'I am around {city} and I know the good spots.']
  },
  ur: {
    intro: ['میں خود کو پرسکون اور بات کرنے میں آسان سمجھتی ہوں۔', 'میں باتونی ہوں، خاموشی مجھے بور کرتی ہے۔', 'مجھے لمبی بات چیت جلدی والی سے زیادہ پسند ہے۔', 'میں تجسس رکھتی ہوں اور بہت سوال پوچھتی ہوں۔', 'میں جلدی ہنس دیتی ہوں، چیزوں کو سنجیدہ نہیں لیتی۔', 'شروع میں خاموش رہتی ہوں، پھر کھل جاتی ہوں۔', 'نئے لوگوں سے ملنا اور ان کا دن سننا اچھا لگتا ہے۔', 'میں کھلی اور سیدھی ہوں، بناوٹی بات نہیں کرتی۔'],
    more: ['صبح پڑھائی کرتی ہوں، اس کے بعد فارغ ہوں۔', 'زیادہ تر وقت {city} سینٹر کے قریب ہوتی ہوں۔', 'مجھے موسیقی، لمبی سیر اور کافی پسند ہے۔', 'عموماً فون پر رہتی ہوں، جلدی جواب دیتی ہوں۔', 'لمبے ٹیکسٹ سے زیادہ وائس نوٹ پسند ہیں۔', 'آپ کہاں سے ہیں، یہ سننا اچھا لگتا ہے۔', 'حلقہ چھوٹا اور شامیں خاموش رکھتی ہوں۔', '{city} کے آس پاس رہتی ہوں، اچھی جگہیں جانتی ہوں۔']
  },
  tr: {
    intro: ['Kendimi sakin ve konuşması kolay biri olarak tanımlarım.', 'Ben konuşkanım, sessizlik beni sıkar.', 'Hızlı sohbetten çok yavaş sohbeti severim.', 'Meraklıyım, çok soru sorarım.', 'Kolay gülerim, her şeyi ciddiye almam.', 'Önce susarım, sonra açılırım.', 'Yeni insanlarla tanışmayı ve günlerini dinlemeyi severim.', 'Sıcak ve direktim, oyunlu muhabbet sevmem.'],
    more: ['Sabahları ders çalışıyorum, sonrası boşum.', 'Zamanımın çoğu {city} merkezde geçiyor.', 'Müzik, uzun yürüyüş ve kahve bana iyi gelir.', 'Genelde telefondayım, hızlı cevap veririm.', 'Uzun yazıdan çok sesli mesajı severim.', 'Nereden olduğunu duymayı severim.', 'Çevrem dar, akşamlarım sessiz.', '{city} çevresindeyim, iyi yerleri bilirim.']
  },
  bn: {
    intro: ['নিজেকে শান্ত ও সহজে কথা বলার মতো বলব।', 'আমি কথাবলা, নীরবতা আমাকে ক্লান্ত করে।', 'দ্রুত আলাপের চেয়ে ধীর আলাপ ভালো লাগে।', 'আমি কৌতূহলী, অনেক প্রশ্ন করি।', 'সহজে হাসি, কিছুই বেশি গুরুত্ব দিই না।', 'শুরুতে চুপ থাকি, পরে খুলে যাই।', 'নতুন মানুষের সাথে দেখা ও তাদের দিন শুনতে ভালো লাগে।', 'আমি উষ্ণ ও সরাসরি, ভান করা কথা পছন্দ করি না।'],
    more: ['সকালে পড়ি, তারপর ফাঁকা থাকি।', 'বেশিরভাগ সময় {city} কেন্দ্রের কাছে থাকি।', 'গান, লম্বা হাঁটা আর কফি ভালো লাগে।', 'সাধারণত ফোনে থাকি, দ্রুত উত্তর দিই।', 'লম্বা লেখার চেয়ে ভয়েস নোট ভালো লাগে।', 'আপনি কোথা থেকে এসেছেন শুনতে ভালো লাগে।', 'বৃত্ত ছোট রাখি, সন্ধ্যা শান্ত রাখি।', '{city} এর আশপাশে থাকি, ভালো জায়গা চিনি।']
  }
};

export const descTemplates = desc;
