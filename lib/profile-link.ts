/** Public links contain a card ID only. Resolve the current approved destination on the server. */
export function contactPath(id: string, optedOut: boolean): string {
  return `/api/profile-contact/${encodeURIComponent(id)}${optedOut ? '?optout=1' : ''}`;
}

// Drop the domestic trunk prefix when a Turkish mobile already has its country code.
function internationalMobile(digits: string): string {
  return digits.replace(/^900(5\d{9})$/, '90$1');
}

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
    return `https://wa.me/${internationalMobile(digits)}`;
  }
  const address = /^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;
  let url: URL;
  try { url = new URL(address); } catch { throw new Error('Telefon numarası veya geçerli bir web adresi girin.'); }
  if (!['https:', 'http:'].includes(url.protocol) || !url.hostname.includes('.') || url.username || url.password) {
    throw new Error('Geçerli bir web adresi girin (ör. ornek.com).');
  }
  if (['api.whatsapp.com', 'web.whatsapp.com', 'www.whatsapp.com', 'whatsapp.com'].includes(url.hostname) && /^\/send\/?$/.test(url.pathname)) {
    const phone = url.searchParams.get('phone');
    if (phone && internationalMobile(phone) !== phone) url.searchParams.set('phone', internationalMobile(phone));
  } else if (['wa.me', 'www.wa.me'].includes(url.hostname)) {
    url.pathname = url.pathname.replace(/^\/900(5\d{9})(\/?)$/, '/90$1$2');
  }
  return url.href;
}
