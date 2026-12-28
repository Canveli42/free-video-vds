import { useEffect, useState } from 'react';
import { clearMarketingCookies, eligibleAdLanding, PREFERENCE_KEY, readMarketingChoice, saveMarketingChoice, syncMetaPixel } from '../lib/meta-pixel.mjs';

type Choice = 'allow' | 'deny' | null;
const texts = {
  tr: {
    settings: 'Çerez tercihleri', title: 'Reklam ölçümü', details: 'Ayrıntılar',
    brief: 'İzin verirsen bu reklam ziyaretini Meta ölçer. Reddetsen de siteyi kullanabilirsin.',
    info: 'İzin verirseniz Meta Pixel yalnızca Facebook reklamından açılan ana sayfa görüntülemesini Meta’ya gönderir. Sayfa URL’si, reklam tıklama kimliği, tarayıcı bilgileri ve IP adresi işlenebilir; Meta reklam ölçümü için çerez kullanabilir ve verileri yurt dışında işleyebilir.',
    control: 'Reddetseniz de siteyi kullanabilirsiniz. Tercihinizi ana sayfadaki bu bağlantıdan her zaman değiştirebilirsiniz. Tercihiniz 180 gün geçerlidir.',
    privacy: 'Meta Gizlilik İlkesi', allow: 'İzin ver', deny: 'Reddet', close: 'Kapat',
    allowed: 'Mevcut tercih: izin verildi.', denied: 'Mevcut tercih: reddedildi.'
  },
  en: {
    settings: 'Cookie preferences', title: 'Ad measurement', details: 'Details',
    brief: 'Allow Meta to measure this ad visit. The site works if you decline.',
    info: 'If you allow it, Meta Pixel sends Meta a page view only when the homepage is opened from a Facebook ad. The page URL, ad click ID, browser information and IP address may be processed. Meta may use cookies for ad measurement and process data abroad.',
    control: 'You can use the site if you decline. Change your choice at any time using this link on the homepage. Your choice is valid for 180 days.',
    privacy: 'Meta Privacy Policy', allow: 'Allow', deny: 'Decline', close: 'Close',
    allowed: 'Current choice: allowed.', denied: 'Current choice: declined.'
  },
  ur: {
    settings: 'کوکی کی ترجیحات', title: 'اشتہار کی پیمائش', details: 'تفصیلات',
    brief: 'اجازت دینے پر Meta اس اشتہاری وزٹ کی پیمائش کرے گا۔ انکار پر بھی ویب سائٹ استعمال کر سکتے ہیں۔',
    info: 'اجازت دینے پر Meta Pixel صرف فیس بک اشتہار سے ہوم پیج کھولنے کا واقعہ Meta کو بھیجے گا۔ صفحے کا پتہ، اشتہار پر کلک کی شناخت، براؤزر کی معلومات اور آئی پی پتہ استعمال ہو سکتے ہیں۔ Meta اشتہارات کی پیمائش کے لیے کوکیز استعمال اور بیرون ملک ڈیٹا پراسیس کر سکتا ہے۔',
    control: 'انکار کرنے پر بھی آپ ویب سائٹ استعمال کر سکتے ہیں۔ ہوم پیج پر اس لنک سے کسی بھی وقت اپنی ترجیح تبدیل کریں۔ آپ کی ترجیح 180 دن تک مؤثر رہے گی۔',
    privacy: 'Meta کی رازداری کی پالیسی', allow: 'اجازت دیں', deny: 'انکار کریں', close: 'بند کریں',
    allowed: 'موجودہ ترجیح: اجازت ہے۔', denied: 'موجودہ ترجیح: انکار۔'
  }
};

export default function MetaPixelConsent({ language, localized }: { language: string; localized?: typeof texts.en }) {
  const copy = localized || texts[language as keyof typeof texts] || texts.en;
  const [choice, setChoice] = useState<Choice>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const match = eligibleAdLanding(window.location.href, document.referrer);
    const saved = readMarketingChoice(window) as Choice;
    setChoice(saved);
    setOpen(match && saved === null);
    syncMetaPixel(window, saved === 'allow');
    const update = (event: StorageEvent) => {
      if (event.key !== null && event.key !== PREFERENCE_KEY) return;
      const next = readMarketingChoice(window) as Choice;
      setChoice(next);
      syncMetaPixel(window, next === 'allow');
    };
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, []);
  const choose = (next: 'allow' | 'deny') => {
    saveMarketingChoice(window, next);
    syncMetaPixel(window, next === 'allow');
    // The preference can also be withdrawn from a home page with no active Pixel.
    if (next === 'deny') clearMarketingCookies(window);
    setChoice(next);
    setOpen(false);
  };
  return (
    <div className="fv-privacy" dir={language === 'ur' ? 'rtl' : 'ltr'}>
      <button type="button" className="fv-privacy-trigger" aria-expanded={open} onClick={() => setOpen(previous => !previous)}>{copy.settings}</button>
      {open && <section className="fv-privacy-panel" aria-labelledby="fv-privacy-title">
        <h2 id="fv-privacy-title">{copy.title}</h2>
        <button type="button" className="fv-privacy-close" aria-label={copy.close} onClick={() => setOpen(false)}>×</button>
        <p className="fv-privacy-brief">{copy.brief}</p>
        <details className="fv-privacy-details">
          <summary>{copy.details}</summary>
          <p>{copy.info}</p>
          <p>{copy.control} <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer">{copy.privacy}</a></p>
          {choice && <p role="status">{choice === 'allow' ? copy.allowed : copy.denied}</p>}
        </details>
        <div className="fv-privacy-actions">
          <button type="button" onClick={() => choose('deny')}>{copy.deny}</button>
          <button type="button" onClick={() => choose('allow')}>{copy.allow}</button>
        </div>
      </section>}
    </div>
  );
}
