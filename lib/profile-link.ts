/** Convert a plain phone number to a WhatsApp deep link; preserve website destinations. */
export function profileDestination(value: string): string {
  const raw = value.trim();
  if (!raw) return '';
  if (/^[+\d\s().-]+$/.test(raw)) {
    let digits = raw.replace(/\D/g, '');
    if (raw.trim().startsWith('00')) digits = digits.slice(2);
    else if (!raw.trim().startsWith('+')) {
      if (digits.startsWith('0')) digits = `90${digits.slice(1)}`;
      else if (!(digits.startsWith('90') && digits.length === 12)) digits = `90${digits}`;
    }
    if (digits.length < 10 || digits.length > 15) throw new Error('Telefon numarasını ve alan kodunu kontrol edin.');
    return `https://wa.me/${digits}`;
  }
  const address = /^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;
  let url: URL;
  try { url = new URL(address); } catch { throw new Error('Telefon numarası veya geçerli bir web adresi girin.'); }
  if (!['https:', 'http:'].includes(url.protocol) || !url.hostname.includes('.') || url.username || url.password) {
    throw new Error('Geçerli bir web adresi girin (ör. ornek.com).');
  }
  return url.href;
}
