export type { AppRoutePath, RouteConfirmationState, RouteNavigateFn } from './route.types';
export {
  DEFAULT_REFERRAL_FORM_VALUES,
  REQUIRED_REFERRAL_FIELD_NAMES,
  type ReferralDraftRecord,
  type ReferralFormValues,
  type ReferralSubmissionPayload,
  type ReferralSubmitFailure,
  type ReferralSubmitResult,
  type ReferralSubmitSuccess,
  type ReferralTransportErrorCode,
  type RequiredReferralFieldName,
} from './referral.types';
export {
  collapseWhitespace,
  createRequestId,
  formatReferenceCode,
  isValidNormalizedPhone,
  normalizeEmail,
  normalizePhilippinePhone,
  normalizeReferralSubmission,
  type NormalizeSubmissionOptions,
} from './referral.normalize';
export {
  countCompletedGroups,
  validateContactNumber,
  validateEmail,
  validateFamilyConsent,
  validateLocation,
  validatePatientFullName,
  validatePrivacyConsent,
  validateReferralForm,
  validateRelationToPatient,
  validateRelativeName,
  validateReligion,
  type ReferralGroupProgress,
  type ReferralValidationErrors,
} from './referral.validation';
