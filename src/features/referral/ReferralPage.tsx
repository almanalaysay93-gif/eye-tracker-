import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useForm, useWatch, type FieldErrors } from 'react-hook-form';
import { withBase } from '@shared/config';
import { useConnectivity } from '@shared/offline';
import {
  DEFAULT_REFERRAL_FORM_VALUES,
  REQUIRED_REFERRAL_FIELD_NAMES,
  countCompletedGroups,
  validateContactNumber,
  validateEmail,
  validateFamilyConsent,
  validateLocation,
  validatePatientFullName,
  validatePrivacyConsent,
  validateRelationToPatient,
  validateRelativeName,
  validateReligion,
  type ReferralFormValues,
  type RequiredReferralFieldName,
} from '@shared/domain';
import { useTranslation, type TranslationKey, type ValidationErrorKey } from '@shared/i18n';
import { DeskParticles, GlimmerButton, Icon, Seal } from '@shared/ui';
import { ReferralCheckboxField, ReferralTextField } from './components/ReferralField';
import { useReferralDraft } from './hooks/useReferralDraft';
import { useReferralSubmit } from './hooks/useReferralSubmit';
import './styles/referral.css';

export interface ReferralPageProps {
  readonly onNavigate: (path: string, state?: unknown) => void;
}

const FIELD_LABEL_KEYS: Record<RequiredReferralFieldName, TranslationKey> = {
  patientFullName: 'refer.field.patientFullName.label',
  location: 'refer.field.location.label',
  religion: 'refer.field.religion.label',
  relativeName: 'refer.field.relativeName.label',
  relationToPatient: 'refer.field.relationToPatient.label',
  contactNumber: 'refer.field.contactNumber.label',
  email: 'refer.field.email.label',
  familyConsentConfirmed: 'refer.field.familyConsentConfirmed.label',
  dataPrivacyConsentConfirmed: 'refer.field.dataPrivacyConsentConfirmed.label',
};

const FIELD_IDS: Record<RequiredReferralFieldName, string> = {
  patientFullName: 'refer-patient-full-name',
  location: 'refer-location',
  religion: 'refer-religion',
  relativeName: 'refer-relative-name',
  relationToPatient: 'refer-relation',
  contactNumber: 'refer-contact-number',
  email: 'refer-email',
  familyConsentConfirmed: 'refer-family-consent',
  dataPrivacyConsentConfirmed: 'refer-privacy-consent',
};

/** react-hook-form stores the ValidationErrorKey as the error message; text is resolved at render. */
function errorKeyOf(
  errors: FieldErrors<ReferralFormValues>,
  field: RequiredReferralFieldName,
): ValidationErrorKey | undefined {
  const message = errors[field]?.message;
  return typeof message === 'string' && message.startsWith('err.')
    ? (message as ValidationErrorKey)
    : undefined;
}

export function ReferralPage({ onNavigate }: ReferralPageProps) {
  const { t, language } = useTranslation();
  const draft = useReferralDraft();
  const submission = useReferralSubmit();
  const connectivity = useConnectivity();
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const networkErrorRef = useRef<HTMLDivElement>(null);
  const [showRestored, setShowRestored] = useState<boolean>(draft.restoredValues !== null);
  const [summaryVisible, setSummaryVisible] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setFocus,
    formState: { errors, submitCount },
  } = useForm<ReferralFormValues>({
    defaultValues: draft.restoredValues ?? { ...DEFAULT_REFERRAL_FORM_VALUES },
    mode: 'onTouched',
    reValidateMode: 'onChange',
    shouldFocusError: false,
  });

  const watched = useWatch({ control }) as ReferralFormValues;
  const progress = countCompletedGroups({ ...DEFAULT_REFERRAL_FORM_VALUES, ...watched });

  useEffect(() => {
    const previousTitle = document.title;
    document.title = t('refer.pageTitle');
    return () => {
      document.title = previousTitle;
    };
  }, [t]);

  useEffect(() => {
    draft.scheduleSave({ ...DEFAULT_REFERRAL_FORM_VALUES, ...watched });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watched]);

  useEffect(() => {
    if (submission.phase === 'error') {
      networkErrorRef.current?.focus();
    }
  }, [submission.phase]);

  const errorFields = REQUIRED_REFERRAL_FIELD_NAMES.filter((field) => errorKeyOf(errors, field));

  async function onValid(values: ReferralFormValues) {
    setSummaryVisible(false);
    const outcome = await submission.submit(values, language);
    if (outcome) {
      draft.clearDraft();
      onNavigate('/thank-you', outcome.confirmation);
    }
  }

  function onInvalid() {
    setSummaryVisible(true);
    requestAnimationFrame(() => errorSummaryRef.current?.focus());
  }

  function handleClearDraft() {
    draft.clearDraft();
    reset({ ...DEFAULT_REFERRAL_FORM_VALUES });
    setShowRestored(false);
    setSummaryVisible(false);
    submission.resetError();
    setFocus('patientFullName');
  }

  function handleSummaryLink(event: MouseEvent<HTMLAnchorElement>, field: RequiredReferralFieldName) {
    event.preventDefault();
    setFocus(field);
  }

  function handleBack(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate('/');
  }

  const isSubmitting = submission.phase === 'submitting';
  const hasDraftContent = draft.lastSavedAt !== null || showRestored;

  return (
    <main id="main-content" className="share-refer-main">
      <DeskParticles fixed />
      <div className="share-refer-sheet">
        <span className="share-refer__gold-bar" aria-hidden="true" />
        <header className="share-refer__header">
          <a href={withBase('/')} className="share-refer__back" onClick={handleBack}>
            <Icon name="arrow_back" size="sm" />
            <span>{t('refer.backHome')}</span>
          </a>
          <p className="share-refer__eyebrow">{t('refer.eyebrow')}</p>
          <div className="share-refer__title-row">
            <h1 className="share-refer__title">{t('refer.title')}</h1>
            <span className="share-refer__seals">
              <Seal name="doh" size="refer" alt="Department of Health" />
              <Seal name="philnos" size="refer" alt="PhilNOS" />
              <Seal name="share" size="refer" alt={t('seal.shareAlt')} />
              <Seal name="spmc" size="refer" alt={t('seal.spmcAlt')} />
            </span>
          </div>
          <p className="share-refer__subtitle">{t('refer.subtitle')}</p>
        </header>

        <p data-paper="" className="share-refer__reassurance">
          <Icon name="info" size="sm" />
          <span>{t('refer.reassuranceBanner')}</span>
        </p>

        <div className="share-refer__progress">
          <p className="share-refer__progress-label" id="refer-progress-label">
            {t('refer.progressLabel')}
            <span className="tabular-nums">{` ${progress.completedGroups} / ${progress.totalGroups}`}</span>
          </p>
          <ol className="share-refer__progress-steps" aria-labelledby="refer-progress-label">
            {progress.groupStatuses.map((done, index) => (
              <li
                key={index}
                data-paper=""
                className={`share-refer__progress-step${done ? ' share-refer__progress-step--done' : ''}`}
                aria-current={!done && progress.groupStatuses.indexOf(false) === index ? 'step' : undefined}
              >
                <span className="share-refer__progress-dot" aria-hidden="true">
                  {done ? <Icon name="check" size="sm" /> : index + 1}
                </span>
                <span className="share-refer__progress-text">
                  {t(`refer.group${index + 1}.title` as TranslationKey)}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {showRestored ? (
          <div data-paper="" className="share-refer__notice" role="status">
            <Icon name="info" size="sm" />
            <span>{t('refer.draft.restored')}</span>
          </div>
        ) : null}

        {!connectivity.isOnline ? (
          <div data-paper="" className="share-refer__notice share-refer__notice--offline" role="status" aria-live="polite">
            <Icon name="info" size="sm" />
            <span>{t('refer.offline.notice')}</span>
          </div>
        ) : null}

        {summaryVisible && errorFields.length > 0 && submitCount > 0 ? (
          <div
            ref={errorSummaryRef}
            data-paper="" className="share-refer__error-summary"
            role="alert"
            tabIndex={-1}
            aria-labelledby="refer-error-summary-title"
          >
            <p id="refer-error-summary-title" className="share-refer__error-summary-title">
              {t('refer.error.summaryTitle')}
            </p>
            <ul>
              {errorFields.map((field) => (
                <li key={field}>
                  <a href={`#${FIELD_IDS[field]}`} onClick={(event) => handleSummaryLink(event, field)}>
                    {t(FIELD_LABEL_KEYS[field])}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <form
          className="share-refer__form"
          noValidate
          aria-busy={isSubmitting}
          onSubmit={handleSubmit(onValid, onInvalid)}
        >
          <fieldset data-paper="" className="share-refer__group" disabled={isSubmitting}>
            <legend className="share-refer__group-title">
              <span className="share-refer__group-index tabular-nums" aria-hidden="true">1</span>
              {t('refer.group1.title')}
            </legend>
            <p className="share-refer__group-desc">{t('refer.group1.description')}</p>
            <ReferralTextField
              id={FIELD_IDS.patientFullName}
              labelKey="refer.field.patientFullName.label"
              placeholderKey="refer.field.patientFullName.placeholder"
              hintKey="refer.field.patientFullName.hint"
              errorKey={errorKeyOf(errors, 'patientFullName')}
              maxLength={160}
              autoComplete="off"
              registration={register('patientFullName', { validate: (v) => validatePatientFullName(v) ?? true })}
            />
            <ReferralTextField
              id={FIELD_IDS.location}
              labelKey="refer.field.location.label"
              placeholderKey="refer.field.location.placeholder"
              hintKey="refer.field.location.hint"
              errorKey={errorKeyOf(errors, 'location')}
              maxLength={240}
              autoComplete="off"
              registration={register('location', { validate: (v) => validateLocation(v) ?? true })}
            />
            <ReferralTextField
              id={FIELD_IDS.religion}
              labelKey="refer.field.religion.label"
              placeholderKey="refer.field.religion.placeholder"
              hintKey="refer.field.religion.hint"
              errorKey={errorKeyOf(errors, 'religion')}
              maxLength={80}
              autoComplete="off"
              registration={register('religion', { validate: (v) => validateReligion(v) ?? true })}
            />
          </fieldset>

          <fieldset data-paper="" className="share-refer__group" disabled={isSubmitting}>
            <legend className="share-refer__group-title">
              <span className="share-refer__group-index tabular-nums" aria-hidden="true">2</span>
              {t('refer.group2.title')}
            </legend>
            <p className="share-refer__group-desc">{t('refer.group2.description')}</p>
            <ReferralTextField
              id={FIELD_IDS.relativeName}
              labelKey="refer.field.relativeName.label"
              placeholderKey="refer.field.relativeName.placeholder"
              hintKey="refer.field.relativeName.hint"
              errorKey={errorKeyOf(errors, 'relativeName')}
              maxLength={160}
              autoComplete="name"
              registration={register('relativeName', { validate: (v) => validateRelativeName(v) ?? true })}
            />
            <ReferralTextField
              id={FIELD_IDS.relationToPatient}
              labelKey="refer.field.relationToPatient.label"
              placeholderKey="refer.field.relationToPatient.placeholder"
              hintKey="refer.field.relationToPatient.hint"
              errorKey={errorKeyOf(errors, 'relationToPatient')}
              maxLength={80}
              autoComplete="off"
              registration={register('relationToPatient', { validate: (v) => validateRelationToPatient(v) ?? true })}
            />
            <ReferralTextField
              id={FIELD_IDS.contactNumber}
              labelKey="refer.field.contactNumber.label"
              placeholderKey="refer.field.contactNumber.placeholder"
              hintKey="refer.field.contactNumber.hint"
              errorKey={errorKeyOf(errors, 'contactNumber')}
              type="tel"
              inputMode="tel"
              maxLength={32}
              autoComplete="tel"
              registration={register('contactNumber', { validate: (v) => validateContactNumber(v) ?? true })}
            />
            <ReferralTextField
              id={FIELD_IDS.email}
              labelKey="refer.field.email.label"
              placeholderKey="refer.field.email.placeholder"
              hintKey="refer.field.email.hint"
              errorKey={errorKeyOf(errors, 'email')}
              type="email"
              inputMode="email"
              maxLength={160}
              autoComplete="email"
              registration={register('email', { validate: (v) => validateEmail(v) ?? true })}
            />
          </fieldset>

          <fieldset data-paper="" className="share-refer__group" disabled={isSubmitting}>
            <legend className="share-refer__group-title">
              <span className="share-refer__group-index tabular-nums" aria-hidden="true">3</span>
              {t('refer.group3.title')}
            </legend>
            <p className="share-refer__group-desc">{t('refer.group3.description')}</p>
            <ReferralCheckboxField
              id={FIELD_IDS.familyConsentConfirmed}
              labelKey="refer.field.familyConsentConfirmed.label"
              errorKey={errorKeyOf(errors, 'familyConsentConfirmed')}
              registration={register('familyConsentConfirmed', { validate: (v) => validateFamilyConsent(v) ?? true })}
            />
            <ReferralCheckboxField
              id={FIELD_IDS.dataPrivacyConsentConfirmed}
              labelKey="refer.field.dataPrivacyConsentConfirmed.label"
              errorKey={errorKeyOf(errors, 'dataPrivacyConsentConfirmed')}
              registration={register('dataPrivacyConsentConfirmed', {
                validate: (v) => validatePrivacyConsent(v) ?? true,
              })}
            />
            <p data-paper="" className="share-refer__privacy">
              {t('refer.privacy.notice')}{' '}
              <a
                href={withBase('/privacy')}
                className="share-refer__privacy-link"
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                  event.preventDefault();
                  onNavigate('/privacy');
                }}
              >
                {t('privacy.link')}
              </a>
            </p>
          </fieldset>

          {/* Honeypot: hidden from people and assistive tech; bots that fill it are ignored server-side. */}
          <div className="share-refer__hp" aria-hidden="true">
            <label htmlFor="refer-website">Website</label>
            <input id="refer-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
          </div>

          {submission.phase === 'error' ? (
            <div
              ref={networkErrorRef}
              data-paper="" className="share-refer__network-error"
              role="alert"
              tabIndex={-1}
            >
              <p className="share-refer__network-error-title">
                <Icon name="error" size="sm" />
                <span>{t('refer.error.networkTitle')}</span>
              </p>
              <p className="share-refer__network-error-body">{t('refer.error.networkBody')}</p>
            </div>
          ) : null}

          <div className="share-refer__actions">
            <GlimmerButton type="submit" size="lg" fullWidth disabled={isSubmitting} aria-disabled={isSubmitting}>
              {isSubmitting ? (
                <span role="status" aria-live="polite">{t('refer.submit.submitting')}</span>
              ) : submission.phase === 'error' ? (
                <>
                  <Icon name="refresh" size="sm" />
                  <span>{t('refer.error.retry')}</span>
                </>
              ) : (
                t('refer.submit.idle')
              )}
            </GlimmerButton>

            <div className="share-refer__draft-row">
              <span className="share-refer__draft-status" aria-live="polite">
                {draft.lastSavedAt ? t('refer.draft.saved') : ''}
              </span>
              {hasDraftContent ? (
                <button
                  type="button"
                  className="share-refer__draft-clear"
                  onClick={handleClearDraft}
                  disabled={isSubmitting}
                >
                  {t('refer.draft.clear')}
                </button>
              ) : null}
            </div>

          </div>
        </form>
      </div>
    </main>
  );
}

export default ReferralPage;
