import type { ValidationErrorKey } from '@shared/i18n';
import {
  collapseWhitespace,
  isValidNormalizedPhone,
  normalizeEmail,
  normalizePhilippinePhone,
} from './referral.normalize';
import type { ReferralFormValues, RequiredReferralFieldName } from './referral.types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validatePatientFullName(value: string): ValidationErrorKey | undefined {
  const clean = collapseWhitespace(value);
  if (!clean) {
    return 'err.patientFullName.required';
  }
  if (clean.length < 2 || clean.length > 160) {
    return 'err.patientFullName.length';
  }
  return undefined;
}

export function validateLocation(value: string): ValidationErrorKey | undefined {
  const clean = collapseWhitespace(value);
  if (!clean) {
    return 'err.location.required';
  }
  if (clean.length < 2 || clean.length > 240) {
    return 'err.location.length';
  }
  return undefined;
}

export function validateReligion(value: string): ValidationErrorKey | undefined {
  const clean = collapseWhitespace(value);
  if (!clean) {
    return 'err.religion.required';
  }
  if (clean.length < 2 || clean.length > 80) {
    return 'err.religion.length';
  }
  return undefined;
}

export function validateRelativeName(value: string): ValidationErrorKey | undefined {
  const clean = collapseWhitespace(value);
  if (!clean) {
    return 'err.relativeName.required';
  }
  if (clean.length < 2 || clean.length > 160) {
    return 'err.relativeName.length';
  }
  return undefined;
}

export function validateRelationToPatient(value: string): ValidationErrorKey | undefined {
  const clean = collapseWhitespace(value);
  if (!clean) {
    return 'err.relationToPatient.required';
  }
  if (clean.length < 2 || clean.length > 80) {
    return 'err.relationToPatient.length';
  }
  return undefined;
}

export function validateContactNumber(value: string): ValidationErrorKey | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'err.contactNumber.required';
  }
  const normalized = normalizePhilippinePhone(trimmed);
  if (!isValidNormalizedPhone(normalized)) {
    return 'err.contactNumber.invalid';
  }
  return undefined;
}

export function validateEmail(value: string): ValidationErrorKey | undefined {
  const clean = normalizeEmail(value);
  if (!clean) {
    return 'err.email.required';
  }
  if (clean.length > 160 || !EMAIL_PATTERN.test(clean)) {
    return 'err.email.invalid';
  }
  return undefined;
}

export function validateFamilyConsent(value: boolean): ValidationErrorKey | undefined {
  return value === true ? undefined : 'err.familyConsent.required';
}

export function validatePrivacyConsent(value: boolean): ValidationErrorKey | undefined {
  return value === true ? undefined : 'err.privacyConsent.required';
}

export type ReferralValidationErrors = Partial<
  Record<RequiredReferralFieldName, ValidationErrorKey>
>;

/**
 * Validates all 9 required referral fields and returns typed TranslationKey error codes.
 * Zero upfront medical, age, or cause-of-death rejection logic exists.
 */
export function validateReferralForm(values: ReferralFormValues): ReferralValidationErrors {
  const errors: ReferralValidationErrors = {};

  const checks: Array<[RequiredReferralFieldName, ValidationErrorKey | undefined]> = [
    ['patientFullName', validatePatientFullName(values.patientFullName)],
    ['location', validateLocation(values.location)],
    ['religion', validateReligion(values.religion)],
    ['relativeName', validateRelativeName(values.relativeName)],
    ['relationToPatient', validateRelationToPatient(values.relationToPatient)],
    ['contactNumber', validateContactNumber(values.contactNumber)],
    ['email', validateEmail(values.email)],
    ['familyConsentConfirmed', validateFamilyConsent(values.familyConsentConfirmed)],
    ['dataPrivacyConsentConfirmed', validatePrivacyConsent(values.dataPrivacyConsentConfirmed)],
  ];

  for (const [field, errorKey] of checks) {
    if (errorKey) {
      errors[field] = errorKey;
    }
  }

  return errors;
}

export interface ReferralGroupProgress {
  readonly completedGroups: number;
  readonly totalGroups: 3;
  readonly groupStatuses: readonly [boolean, boolean, boolean];
}

/**
 * Computes derived 3-group completion state for the /refer progress header.
 */
export function countCompletedGroups(values: ReferralFormValues): ReferralGroupProgress {
  const group1Done =
    !validatePatientFullName(values.patientFullName) &&
    !validateLocation(values.location) &&
    !validateReligion(values.religion);

  const group2Done =
    !validateRelativeName(values.relativeName) &&
    !validateRelationToPatient(values.relationToPatient) &&
    !validateContactNumber(values.contactNumber) &&
    !validateEmail(values.email);

  const group3Done =
    !validateFamilyConsent(values.familyConsentConfirmed) &&
    !validatePrivacyConsent(values.dataPrivacyConsentConfirmed);

  const completedGroups = Number(group1Done) + Number(group2Done) + Number(group3Done);

  return {
    completedGroups,
    totalGroups: 3,
    groupStatuses: [group1Done, group2Done, group3Done],
  };
}
