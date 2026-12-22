import type { SupportedLanguage } from '@shared/i18n';

export interface ReferralFormValues {
  patientFullName: string;
  location: string;
  religion: string;
  relativeName: string;
  relationToPatient: string;
  contactNumber: string;
  email: string;
  familyConsentConfirmed: boolean;
  dataPrivacyConsentConfirmed: boolean;
  /** Visually hidden honeypot field; must remain empty for legitimate submissions. */
  website: string;
}

export type RequiredReferralFieldName = Exclude<keyof ReferralFormValues, 'website'>;

export const REQUIRED_REFERRAL_FIELD_NAMES: readonly RequiredReferralFieldName[] = Object.freeze([
  'patientFullName',
  'location',
  'religion',
  'relativeName',
  'relationToPatient',
  'contactNumber',
  'email',
  'familyConsentConfirmed',
  'dataPrivacyConsentConfirmed',
]);

export const DEFAULT_REFERRAL_FORM_VALUES: Readonly<ReferralFormValues> = Object.freeze({
  patientFullName: '',
  location: '',
  religion: '',
  relativeName: '',
  relationToPatient: '',
  contactNumber: '',
  email: '',
  familyConsentConfirmed: false,
  dataPrivacyConsentConfirmed: false,
  website: '',
});

export interface ReferralSubmissionPayload {
  readonly requestId: string;
  readonly language: SupportedLanguage;
  readonly submittedAt: string;
  readonly website: string;
  readonly patientFullName: string;
  readonly relativeName: string;
  readonly relationToPatient: string;
  readonly contactNumber: string;
  readonly email: string;
  readonly location: string;
  readonly religion: string;
  readonly familyConsentConfirmed: boolean;
  readonly dataPrivacyConsentConfirmed: boolean;
}

export type ReferralTransportErrorCode =
  | 'offline'
  | 'unconfigured_endpoint'
  | 'timeout'
  | 'network'
  | 'validation'
  | 'server'
  | 'aborted';

export interface ReferralSubmitSuccess {
  readonly ok: true;
  readonly referenceCode: string;
  readonly duplicate: boolean;
  readonly emailQueued: boolean;
  readonly requestId: string;
}

export interface ReferralSubmitFailure {
  readonly ok: false;
  readonly code: ReferralTransportErrorCode;
  readonly retryable: boolean;
  readonly requestId: string;
  readonly status?: number;
  readonly serverCode?: string;
}

export type ReferralSubmitResult = ReferralSubmitSuccess | ReferralSubmitFailure;

export interface ReferralDraftRecord {
  readonly version: 1;
  readonly savedAt: string;
  readonly values: Omit<ReferralFormValues, 'website'>;
}
