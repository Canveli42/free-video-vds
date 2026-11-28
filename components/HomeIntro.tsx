export default function HomeIntro() {
  const cities = [
    ['karachi', 'Karachi'], ['lahore', 'Lahore'], ['islamabad', 'Islamabad'], ['rawalpindi', 'Rawalpindi'],
    ['faisalabad', 'Faisalabad'], ['peshawar', 'Peshawar'], ['multan', 'Multan'], ['gujranwala', 'Gujranwala'],
    ['dhaka', 'Dhaka'], ['chattogram', 'Chattogram'], ['sylhet', 'Sylhet'], ['khulna', 'Khulna'], ['rajshahi', 'Rajshahi'],
    ['delhi', 'Delhi'], ['mumbai', 'Mumbai'], ['bengaluru', 'Bengaluru'], ['hyderabad', 'Hyderabad'], ['chennai', 'Chennai'], ['kolkata', 'Kolkata']
  ];
  const intents = [
    ['without-registration', 'Kayıt olmadan'], ['ladies', 'Bayanlarla'], ['night', 'Gece'],
    ['free', 'Ücretsiz'], ['no-app', 'Uygulamasız'], ['whatsapp', 'WhatsApp ile']
  ];
  return (
    <section className="home-intro">
      <h2>Free video chat in Pakistan, Bangladesh and India</h2>
      <p>
        Browse the profiles above, pick one and continue on WhatsApp. There is no account, no app to install
        and no subscription. Each profile shows its city and the hours it answers; a single short message
        with your area and the time you want is enough.
      </p>
      <p lang="ur" dir="rtl">
        اوپر دی گئی پروفائلز دیکھیں، ایک منتخب کریں اور واٹس ایپ پر بات آگے بڑھائیں۔ کوئی اکاؤنٹ نہیں، کوئی ایپ نہیں،
        کوئی سبسکرپشن نہیں۔ ہر پروفائل پر شہر اور اوقات لکھے ہیں؛ علاقہ اور وقت لکھا ایک مختصر پیغام کافی ہے۔
      </p>

      <h3>Countries</h3>
      <ul className="intro-links">
        <li><a href="/en/video-chat/pakistan/">Pakistan</a></li>
        <li><a href="/bn/video-chat/bangladesh/">Bangladesh</a></li>
        <li><a href="/en/video-chat/india/">India</a></li>
      </ul>

      <h3>Cities</h3>
      <ul className="intro-links">
        {cities.map(([slug, name]) => <li key={slug}><a href={`/en/bolge/${slug}/`}>{name}</a></li>)}
      </ul>

      <h3>How do you want to chat?</h3>
      <ul className="intro-links">
        {intents.map(([slug, name]) => <li key={slug}><a href={`/en/video-chat/${slug}/`}>{name}</a></li>)}
      </ul>
    </section>
  );
}
