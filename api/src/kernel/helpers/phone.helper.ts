// Tối giản: ví dụ với số VN. Bạn có thể thay bằng lib như 'google-libphonenumber'
export function normalizeToE164(raw?: string, country = 'VN') : string {
  if (!raw) return '';
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return '';

  // VN: 0xxxxxxxxx -> +84xxxxxxxxx
  if (country === 'VN') {
    if (digits.startsWith('0')) return `+84${digits.slice(1)}`;
    if (digits.startsWith('84')) return `+${digits}`;
    if (digits.startsWith('+(84)')) return digits.replace('+(', '+').replace(')', '');
  }
  // tối giản fallback
  if (raw.startsWith('+')) return raw;
  return `+${digits}`;
}
