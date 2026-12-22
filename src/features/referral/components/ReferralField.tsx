import type { HTMLInputTypeAttribute } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import type { TranslationKey, ValidationErrorKey } from '@shared/i18n';
import { useTranslation } from '@shared/i18n';
import { Icon } from '@shared/ui';

export interface ReferralTextFieldProps {
  readonly id: string;
  readonly labelKey: TranslationKey;
  readonly placeholderKey: TranslationKey;
  readonly hintKey: TranslationKey;
  readonly errorKey?: ValidationErrorKey;
  readonly registration: UseFormRegisterReturn;
  readonly type?: HTMLInputTypeAttribute;
  readonly inputMode?: 'text' | 'tel' | 'email';
  readonly autoComplete?: string;
  readonly maxLength: number;
}

export function ReferralTextField({
  id,
  labelKey,
  placeholderKey,
  hintKey,
  errorKey,
  registration,
  type = 'text',
  inputMode = 'text',
  autoComplete,
  maxLength,
}: ReferralTextFieldProps) {
  const { t } = useTranslation();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = errorKey ? `${errorId} ${hintId}` : hintId;

  return (
    <div className={`share-refer-field${errorKey ? ' share-refer-field--invalid' : ''}`}>
      <label htmlFor={id} className="share-refer-field__label">
        {t(labelKey)}
        <span className="share-refer-field__required" aria-hidden="true">
          {' *'}
        </span>
      </label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        maxLength={maxLength}
        placeholder={t(placeholderKey)}
        className="share-refer-field__input"
        aria-required="true"
        aria-invalid={errorKey ? 'true' : 'false'}
        aria-describedby={describedBy}
        {...registration}
      />
      {errorKey ? (
        <p id={errorId} className="share-refer-field__error">
          <Icon name="error" size="sm" aria-hidden="true" />
          <span>{t(errorKey)}</span>
        </p>
      ) : null}
      <p id={hintId} className="share-refer-field__hint">
        {t(hintKey)}
      </p>
    </div>
  );
}

export interface ReferralCheckboxFieldProps {
  readonly id: string;
  readonly labelKey: TranslationKey;
  readonly errorKey?: ValidationErrorKey;
  readonly registration: UseFormRegisterReturn;
}

export function ReferralCheckboxField({
  id,
  labelKey,
  errorKey,
  registration,
}: ReferralCheckboxFieldProps) {
  const { t } = useTranslation();
  const errorId = `${id}-error`;

  return (
    <div className={`share-refer-check${errorKey ? ' share-refer-check--invalid' : ''}`}>
      <div className="share-refer-check__row">
        <input
          id={id}
          type="checkbox"
          className="share-refer-check__input"
          aria-required="true"
          aria-invalid={errorKey ? 'true' : 'false'}
          aria-describedby={errorKey ? errorId : undefined}
          {...registration}
        />
        <label htmlFor={id} className="share-refer-check__label">
          {t(labelKey)}
        </label>
      </div>
      {errorKey ? (
        <p id={errorId} className="share-refer-field__error">
          <Icon name="error" size="sm" aria-hidden="true" />
          <span>{t(errorKey)}</span>
        </p>
      ) : null}
    </div>
  );
}
