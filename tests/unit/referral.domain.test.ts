import { describe, expect, it } from 'vitest';
import {
  DEFAULT_REFERRAL_FORM_VALUES,
  countCompletedGroups,
  formatReferenceCode,
  isValidNormalizedPhone,
  normalizePhilippinePhone,
  normalizeReferralSubmission,
  validateReferralForm,
} from '@shared/domain';

const valid = {
  ...DEFAULT_REFERRAL_FORM_VALUES,
  patientFullName: '  Juan   Dela Cruz ',
  location: 'SPMC, Davao City',
  religion: 'Roman Catholic',
  relativeName: 'Maria Santos',
  relationToPatient: 'Daughter',
  contactNumber: '0949 683 6024',
  email: ' Maria@Example.COM ',
  familyConsentConfirmed: true,
  dataPrivacyConsentConfirmed: true,
};

describe('normalizePhilippinePhone (Postel)', () => {
  it.each([
    ['0949 683 6024', '09496836024'],
    ['0949-683-6024', '09496836024'],
    ['(0949) 683 6024', '09496836024'],
    ['+63 949 683 6024', '+639496836024'],
    ['+63 0949 683 6024', '+639496836024'],
    ['639496836024', '+639496836024'],
    ['00639496836024', '+639496836024'],
    ['9496836024', '09496836024'],
  ])('%s -> %s', (input, expected) => {
    const out = normalizePhilippinePhone(input);
    expect(out).toBe(expected);
    expect(isValidNormalizedPhone(out)).toBe(true);
  });

  it('rejects letters-only and too-short input', () => {
    expect(isValidNormalizedPhone(normalizePhilippinePhone('call me'))).toBe(false);
    expect(isValidNormalizedPhone(normalizePhilippinePhone('123'))).toBe(false);
  });
});

describe('validateReferralForm', () => {
  it('accepts a complete referral with no screening rejection', () => {
    expect(validateReferralForm(valid)).toEqual({});
  });

  it('returns a translation key for every empty required field', () => {
    const errors = validateReferralForm({ ...DEFAULT_REFERRAL_FORM_VALUES });
    expect(Object.keys(errors)).toHaveLength(9);
    for (const key of Object.values(errors)) {
      expect(key).toMatch(/^err\./);
    }
  });

  it('requires consents to be strictly true', () => {
    const errors = validateReferralForm({ ...valid, familyConsentConfirmed: false });
    expect(errors.familyConsentConfirmed).toBe('err.familyConsent.required');
  });

  it('rejects an invalid email', () => {
    expect(validateReferralForm({ ...valid, email: 'maria@' }).email).toBe('err.email.invalid');
  });
});

describe('countCompletedGroups', () => {
  it('tracks 3 groups', () => {
    expect(countCompletedGroups(valid).completedGroups).toBe(3);
    expect(countCompletedGroups({ ...valid, email: '' }).groupStatuses).toEqual([true, false, true]);
  });
});

describe('normalizeReferralSubmission', () => {
  it('collapses whitespace, lowercases email, normalizes phone', () => {
    const payload = normalizeReferralSubmission(valid, {
      requestId: '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
      language: 'fil',
      submittedAt: '2026-12-22T00:00:00.000Z',
    });
    expect(payload.patientFullName).toBe('Juan Dela Cruz');
    expect(payload.email).toBe('maria@example.com');
    expect(payload.contactNumber).toBe('09496836024');
    expect(payload.language).toBe('fil');
  });

  it('derives a PII-free reference code', () => {
    expect(formatReferenceCode('1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed')).toBe('SHARE-1B9D6BCD');
  });
});
