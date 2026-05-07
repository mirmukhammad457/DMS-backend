import { parsePhoneNumber } from 'libphonenumber-js/max';

export function normalizePhone(phone: string): string {
  const parsed = parsePhoneNumber(phone, 'UZ');
  return parsed.number;
}