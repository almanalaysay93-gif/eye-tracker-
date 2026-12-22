/**
 * Removes personal data before anything leaves the device.
 * Strips the 9 referral field keys, email addresses, phone numbers, request bodies,
 * and URL query strings and fragments.
 */
export const PII_FIELD_KEYS: readonly string[] = Object.freeze([
  'patientFullName',
  'location',
  'religion',
  'relativeName',
  'relationToPatient',
  'contactNumber',
  'email',
  'familyConsentConfirmed',
  'dataPrivacyConsentConfirmed',
  'website',
  'payload',
  'body',
  'data',
  'cookies',
  'headers',
]);

const REDACTED = '[redacted]';
const EMAIL_RE = /[^\s@"'<>]+@[^\s@"'<>]+\.[a-z]{2,}/gi;
// 7+ digits with optional +, spaces, dashes, dots, or parentheses between them.
const PHONE_RE = /\+?\(?\d[\d\s().-]{5,}\d/g;
const URL_QUERY_RE = /(https?:\/\/[^\s?#"']+)[?#][^\s"']*/gi;
const FIELD_KEYS = new Set(PII_FIELD_KEYS.map((k) => k.toLowerCase()));

export function scrubString(value: string): string {
  return value
    .replace(URL_QUERY_RE, '$1')
    .replace(EMAIL_RE, REDACTED)
    .replace(PHONE_RE, (match) => (match.replace(/\D/g, '').length >= 7 ? REDACTED : match));
}

export function scrubValue(value: unknown, depth = 0): unknown {
  if (depth > 8) {
    return REDACTED;
  }
  if (typeof value === 'string') {
    return scrubString(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => scrubValue(item, depth + 1));
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, inner] of Object.entries(value as Record<string, unknown>)) {
      out[key] = FIELD_KEYS.has(key.toLowerCase()) ? REDACTED : scrubValue(inner, depth + 1);
    }
    return out;
  }
  return value;
}

/** Sentry beforeSend / beforeBreadcrumb compatible scrubber. */
export function scrubEvent<T>(event: T): T {
  return scrubValue(event) as T;
}
