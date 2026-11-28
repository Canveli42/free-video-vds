export const countries = [
  { code: 'pk', name: { en: 'Pakistan', ur: 'پاکستان', tr: 'Pakistan', bn: 'পাকিস্তান' }, sort: 1 },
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
];

export const cityBySlug = slug => cities.find(c => c.slug === slug) || null;
export const countryByCode = code => countries.find(c => c.code === code) || null;
export const citiesOf = code => cities.filter(c => c.country === code).sort((a, b) => a.sort - b.sort);
export const cityName = (city, lang) => city?.name?.[lang] || city?.name?.en || '';
