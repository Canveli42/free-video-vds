export default function HomeIntro() {
  const cities = [['karachi','کراچی'],['lahore','لاہور'],['islamabad','اسلام آباد'],['rawalpindi','راولپنڈی'],['faisalabad','فیصل آباد'],['peshawar','پشاور'],['multan','ملتان'],['gujranwala','گوجرانوالہ'],['hyderabad','حیدرآباد'],['quetta','کوئٹہ'],['sialkot','سیالکوٹ'],['bahawalpur','بہاولپور'],['sargodha','سرگودھا'],['gujrat','گجرات'],['sheikhupura','شیخوپورہ'],['jhang','جھنگ'],['rahim-yar-khan','رحیم یار خان'],['sukkur','سکھر'],['mardan','مردان'],['abbottabad','ایبٹ آباد'],['sahiwal','ساہیوال'],['okara','اوکاڑہ'],['kasur','قصور'],['chiniot','چنیوٹ']];
  const intents = [['without-registration','بغیر رجسٹریشن'],['ladies','ویڈیو چیٹ'],['night','رات کی گفتگو'],['free','مفت ویڈیو چیٹ'],['no-app','براؤزر میں'],['whatsapp','واٹس ایپ'],['random','بے ترتیب'],['girls-number','کال نمبر'],['students','طلبہ'],['friendship','دوستی']];
  const countries = [['pk','پاکستان'],['bd','بنگلہ دیش'],['in','بھارت']];
  return <section className="home-intro" lang="ur" dir="rtl">
    <h2>پاکستان میں مفت ویڈیو چیٹ</h2>
    <p>آن لائن پروفائلز دیکھیں اور رابطے کے دستیاب اختیارات استعمال کریں۔ ہماری ویڈیو چیٹ سروس اشتہارات کی آمدنی سے چلتی ہے، اس لیے کوئی سبسکرپشن یا سروس فیس نہیں۔ بیرونی پیغام رسانی کی سروس کی اپنی ضروریات ہو سکتی ہیں۔</p>
    <h3>ملک</h3><ul className="intro-links">{countries.map(([code,name]) => <li key={code}><a href={`/ur/video-chat/${code}/`}>{name}</a></li>)}</ul>
    <h3>شہر</h3><ul className="intro-links">{cities.map(([slug,name]) => <li key={slug}><a href={`/ur/bolge/${slug}/`}>{name}</a></li>)}</ul>
    <h3>آن لائن گفتگو کے طریقے</h3><ul className="intro-links">{intents.map(([slug,name]) => <li key={slug}><a href={`/ur/video-chat/${slug}/`}>{name}</a></li>)}</ul>
    <h3>رہنمائی</h3><ul className="intro-links"><li><a href="/blog/">بلاگ اور رہنمائی</a></li></ul>
  </section>;
}
