export const countries = [
  { code: 'pk', name: { en: 'Pakistan', ur: 'پاکستان', tr: 'Pakistan', bn: 'পাকিস্তান' }, sort: 1 },
  { code: 'bd', name: { en: 'Bangladesh', ur: 'بنگلہ دیش', tr: 'Bangladeş', bn: 'বাংলাদেশ' }, sort: 2 },
  { code: 'in', name: { en: 'India', ur: 'بھارت', tr: 'Hindistan', bn: 'ভারত' }, sort: 3 }
];

export const cities = [
  { slug: 'karachi', country: 'pk', name: { en: 'Karachi', ur: 'کراچی' }, sort: 1 },
  { slug: 'lahore', country: 'pk', name: { en: 'Lahore', ur: 'لاہور' }, sort: 2 },
  { slug: 'islamabad', country: 'pk', name: { en: 'Islamabad', ur: 'اسلام آباد' }, sort: 3 },
  { slug: 'rawalpindi', country: 'pk', name: { en: 'Rawalpindi', ur: 'راولپنڈی' }, sort: 4 },
  { slug: 'faisalabad', country: 'pk', name: { en: 'Faisalabad', ur: 'فیصل آباد' }, sort: 5 },
  { slug: 'peshawar', country: 'pk', name: { en: 'Peshawar', ur: 'پشاور' }, sort: 6 },
  { slug: 'multan', country: 'pk', name: { en: 'Multan', ur: 'ملتان' }, sort: 7 },
  { slug: 'gujranwala', country: 'pk', name: { en: 'Gujranwala', ur: 'گوجرانوالہ' }, sort: 8 },
  { slug: 'dhaka', country: 'bd', name: { en: 'Dhaka', ur: 'ڈھاکہ', bn: 'ঢাকা' }, sort: 9 },
  { slug: 'chattogram', country: 'bd', name: { en: 'Chattogram', ur: 'چٹاگانگ', bn: 'চট্টগ্রাম' }, sort: 10 },
  { slug: 'sylhet', country: 'bd', name: { en: 'Sylhet', ur: 'سلہٹ', bn: 'সিলেট' }, sort: 11 },
  { slug: 'khulna', country: 'bd', name: { en: 'Khulna', ur: 'کھلنا', bn: 'খুলনা' }, sort: 12 },
  { slug: 'rajshahi', country: 'bd', name: { en: 'Rajshahi', ur: 'راجشاہی', bn: 'রাজশাহী' }, sort: 13 },
  { slug: 'delhi', country: 'in', name: { en: 'Delhi', ur: 'دہلی' }, sort: 14 },
  { slug: 'mumbai', country: 'in', name: { en: 'Mumbai', ur: 'ممبئی' }, sort: 15 },
  { slug: 'bengaluru', country: 'in', name: { en: 'Bengaluru', ur: 'بنگلور' }, sort: 16 },
  { slug: 'hyderabad', country: 'in', name: { en: 'Hyderabad', ur: 'حیدرآباد' }, sort: 17 },
  { slug: 'chennai', country: 'in', name: { en: 'Chennai', ur: 'چنئی' }, sort: 18 },
  { slug: 'kolkata', country: 'in', name: { en: 'Kolkata', ur: 'کولکتہ' }, sort: 19 }
];

export const cityBySlug = slug => cities.find(c => c.slug === slug) || null;
export const countryByCode = code => countries.find(c => c.code === code) || null;
export const citiesOf = code => cities.filter(c => c.country === code).sort((a, b) => a.sort - b.sort);
export const cityName = (city, lang) => city?.name?.[lang] || city?.name?.en || '';
