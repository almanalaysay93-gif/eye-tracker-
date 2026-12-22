import type { SupportedLanguage } from '@shared/i18n';
import type { ReferralFormValues, ReferralSubmissionPayload } from './referral.types';

/**
 * Trims surrounding whitespace and collapses internal runs of whitespace into a single space.
 */
export function collapseWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

/**
 * Normalizes an email address by trimming whitespace and converting to lowercase.
 */
export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Normalizes Philippine and international telephone input under Postel's Law.
 * Accepts formats such as "0949 683 6024", "0949-683-6024", "+63 949 683 6024",
 * "(082) 227-2731", or "639496836024" and emits a clean digit or "+<digits>" string.
 */
export function normalizePhilippinePhone(rawValue: string): string {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return '';
  }

  const hasLeadingPlus = trimmed.startsWith('+');
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (!digitsOnly) {
    return '';
  }

  if (hasLeadingPlus) {
    // Normalize "+6309..." accidental trunk zero into "+639..."
    if (digitsOnly.startsWith('6309') && digitsOnly.length === 13) {
      return `+63${digitsOnly.slice(3)}`;
    }
    return `+${digitsOnly}`;
  }

  if (digitsOnly.startsWith('0063') && digitsOnly.length >= 13) {
    const localPart = digitsOnly.slice(4);
    const cleanedLocal = localPart.startsWith('0') ? localPart.slice(1) : localPart;
    return `+63${cleanedLocal}`;
  }

  if (digitsOnly.startsWith('63') && digitsOnly.length >= 11 && digitsOnly.length <= 13) {
    const localPart = digitsOnly.slice(2);
    const cleanedLocal = localPart.startsWith('0') ? localPart.slice(1) : localPart;
    return `+63${cleanedLocal}`;
  }

  if (digitsOnly.length === 10 && digitsOnly.startsWith('9')) {
    return `0${digitsOnly}`;
  }

  return digitsOnly;
}

/**
 * Validates a normalized phone string for Philippine mobile, landline, or E.164 format.
 */
export function isValidNormalizedPhone(normalizedPhone: string): boolean {
  if (!normalizedPhone || normalizedPhone.length > 32) {
    return false;
  }

  const digitsOnly = normalizedPhone.replace(/\D/g, '');
  if (digitsOnly.length < 7 || digitsOnly.length > 15) {
    return false;
  }

  if (normalizedPhone.startsWith('+639')) {
    return /^\+639\d{9}$/.test(normalizedPhone);
  }

  if (normalizedPhone.startsWith('09')) {
    return /^09\d{9}$/.test(normalizedPhone);
  }

  return /^\+?\d{7,15}$/.test(normalizedPhone);
}

/**
 * Generates a UUID v4 request identifier for client-server idempotency.
 */
export function createRequestId(): string {
  if (typeof globalThis.crypto !== 'undefined') {
    if (typeof globalThis.crypto.randomUUID === 'function') {
      return globalThis.crypto.randomUUID();
    }
    if (typeof globalThis.crypto.getRandomValues === 'function') {
      const bytes = new Uint8Array(16);
      globalThis.crypto.getRandomValues(bytes);
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
  }

  const randPart = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0');
  return `${randPart()}${randPart()}-${randPart()}-4${randPart().slice(1)}-8${randPart().slice(1)}-${randPart()}${randPart()}${randPart()}`;
}

/**
 * Derives a non-PII human-readable reference code from a request UUID.
 * Matches /^[A-Za-z0-9-]{4,32}$/ enforced by ConfirmationPage.
 */
export function formatReferenceCode(requestId: string): string {
  const compact = requestId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8).toUpperCase();
  if (compact.length < 4) {
    return 'SHARE-REFERRAL';
  }
  return `SHARE-${compact}`;
}

export interface NormalizeSubmissionOptions {
  readonly requestId: string;
  readonly language: SupportedLanguage;
  readonly submittedAt?: string;
}

/**
 * Produces a clean, normalized submission payload ready for Apps Script POST or offline queue storage.
 */
export function normalizeReferralSubmission(
  values: ReferralFormValues,
  options: NormalizeSubmissionOptions,
): ReferralSubmissionPayload {
  return {
    requestId: options.requestId.trim(),
    language: options.language,
    submittedAt: options.submittedAt ?? new Date().toISOString(),
    website: values.website.trim(),
    patientFullName: collapseWhitespace(values.patientFullName),
    relativeName: collapseWhitespace(values.relativeName),
    relationToPatient: collapseWhitespace(values.relationToPatient),
    contactNumber: normalizePhilippinePhone(values.contactNumber),
    email: normalizeEmail(values.email),
    location: collapseWhitespace(values.location),
    religion: collapseWhitespace(values.religion),
    familyConsentConfirmed: values.familyConsentConfirmed === true,
    dataPrivacyConsentConfirmed: values.dataPrivacyConsentConfirmed === true,
  };
}
