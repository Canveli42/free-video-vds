export default function HomeIntro() {
 const cities = [['karachi','کراچی'],['lahore','لاہور'],['islamabad','اسلام آباد'],['rawalpindi','راولپنڈی'],['faisalabad','فیصل آباد'],['peshawar','پشاور'],['multan','ملتان'],['gujranwala','گوجرانوالہ']];
 const intents = [['without-registration','بغیر رجسٹریشن'],['ladies','ویڈیو چیٹ'],['night','رات کی گفتگو'],['free','مفت ویڈیو چیٹ'],['no-app','براؤزر میں'],['whatsapp','واٹس ایپ']];
 return <section className="home-intro" lang="ur" dir="rtl">
   <h2>پاکستان میں مفت ویڈیو چیٹ</h2>
   <p>آن لائن پروفائلز دیکھیں اور رابطے کے دستیاب اختیارات استعمال کریں۔ ہماری ویڈیو چیٹ سروس اشتہارات کی آمدنی سے چلتی ہے، اس لیے کوئی سبسکرپشن یا سروس فیس نہیں۔ بیرونی پیغام رسانی کی سروس کی اپنی ضروریات ہو سکتی ہیں۔</p>
   <h3>پاکستان</h3><ul className="intro-links"><li><a href="/ur/video-chat/pk/">پاکستان کے شہر</a></li></ul>
   <h3>شہر</h3><ul className="intro-links">{cities.map(([slug,name]) => <li key={slug}><a href={`/ur/bolge/${slug}/`}>{name}</a></li>)}</ul>
   <h3>آن لائن گفتگو کے طریقے</h3><ul className="intro-links">{intents.map(([slug,name]) => <li key={slug}><a href={`/ur/video-chat/${slug}/`}>{name}</a></li>)}</ul>
 </section>;
}
