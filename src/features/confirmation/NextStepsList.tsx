import { useTranslation, type TranslationKey } from '@shared/i18n';

interface NextStepItem {
  readonly numeral: string;
  readonly titleKey: TranslationKey;
  readonly bodyKey: TranslationKey;
}

const NEXT_STEPS: readonly NextStepItem[] = [
  {
    numeral: '1',
    titleKey: 'confirm.step1.title',
    bodyKey: 'confirm.step1.body',
  },
  {
    numeral: '2',
    titleKey: 'confirm.step2.title',
    bodyKey: 'confirm.step2.body',
  },
  {
    numeral: '3',
    titleKey: 'confirm.step3.title',
    bodyKey: 'confirm.step3.body',
  },
];

export function NextStepsList() {
  const { t } = useTranslation();

  return (
    <section className="share-confirm__steps" aria-labelledby="confirm-next-steps-heading">
      <h2 id="confirm-next-steps-heading" className="share-confirm__steps-heading">
        {t('confirm.nextStepsHeading')}
      </h2>
      <ol className="share-confirm__steps-list">
        {NEXT_STEPS.map((step) => (
          <li key={step.numeral} data-paper="" className="share-confirm__step-item">
            <span className="share-confirm__step-badge tabular-nums" aria-hidden="true">
              {step.numeral}
            </span>
            <div className="share-confirm__step-content">
              <h3 className="share-confirm__step-title">{t(step.titleKey)}</h3>
              <p className="share-confirm__step-body">{t(step.bodyKey)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
