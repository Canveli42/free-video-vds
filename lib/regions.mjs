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
  { slug: 'hyderabad', country: 'pk', name: { en: 'Hyderabad', ur: 'حیدرآباد' }, sort: 9 },
  { slug: 'quetta', country: 'pk', name: { en: 'Quetta', ur: 'کوئٹہ' }, sort: 10 },
  { slug: 'sialkot', country: 'pk', name: { en: 'Sialkot', ur: 'سیالکوٹ' }, sort: 11 },
  { slug: 'bahawalpur', country: 'pk', name: { en: 'Bahawalpur', ur: 'بہاولپور' }, sort: 12 },
  { slug: 'sargodha', country: 'pk', name: { en: 'Sargodha', ur: 'سرگودھا' }, sort: 13 },
  { slug: 'gujrat', country: 'pk', name: { en: 'Gujrat', ur: 'گجرات' }, sort: 14 },
  { slug: 'sheikhupura', country: 'pk', name: { en: 'Sheikhupura', ur: 'شیخوپورہ' }, sort: 15 },
  { slug: 'jhang', country: 'pk', name: { en: 'Jhang', ur: 'جھنگ' }, sort: 16 },
  { slug: 'rahim-yar-khan', country: 'pk', name: { en: 'Rahim Yar Khan', ur: 'رحیم یار خان' }, sort: 17 },
  { slug: 'sukkur', country: 'pk', name: { en: 'Sukkur', ur: 'سکھر' }, sort: 18 },
  { slug: 'mardan', country: 'pk', name: { en: 'Mardan', ur: 'مردان' }, sort: 19 },
  { slug: 'abbottabad', country: 'pk', name: { en: 'Abbottabad', ur: 'ایبٹ آباد' }, sort: 20 },
  { slug: 'sahiwal', country: 'pk', name: { en: 'Sahiwal', ur: 'ساہیوال' }, sort: 21 },
  { slug: 'okara', country: 'pk', name: { en: 'Okara', ur: 'اوکاڑہ' }, sort: 22 },
  { slug: 'kasur', country: 'pk', name: { en: 'Kasur', ur: 'قصور' }, sort: 23 },
  { slug: 'chiniot', country: 'pk', name: { en: 'Chiniot', ur: 'چنیوٹ' }, sort: 24 },
];

export const cityBySlug = slug => cities.find(c => c.slug === slug) || null;
export const countryByCode = code => countries.find(c => c.code === code) || null;
export const citiesOf = code => cities.filter(c => c.country === code).sort((a, b) => a.sort - b.sort);
export const cityName = (city, lang) => city?.name?.[lang] || city?.name?.en || '';
