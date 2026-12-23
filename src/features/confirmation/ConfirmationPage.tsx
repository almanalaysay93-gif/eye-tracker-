import { useEffect, useState, type MouseEvent } from 'react';
import { APP_CONFIG, withBase, type ConfirmationState } from '@shared/config';
import { useTranslation } from '@shared/i18n';
import { Icon, Seal } from '@shared/ui';
import { CoordinatorCallButton } from './CoordinatorCallButton';
import { NextStepsList } from './NextStepsList';
import { NoIndexGuard } from './NoIndexGuard';
import './styles/confirmation.css';

export interface ConfirmationPageProps {
  readonly confirmationState?: ConfirmationState | null;
  readonly onNavigate: (path: string) => void;
}

function sanitizeConfirmationState(candidate: unknown): ConfirmationState | null {
  if (!candidate || typeof candidate !== 'object') {
    return null;
  }
  const record = candidate as Record<string, unknown>;
  const status = record.status;
  const referenceCode = record.referenceCode;
  if (status !== 'submitted' && status !== 'queued') {
    return null;
  }
  if (typeof referenceCode !== 'string' || !/^[A-Za-z0-9-]{4,32}$/.test(referenceCode)) {
    return null;
  }
  return {
    status,
    referenceCode,
  };
}

function readTransientConfirmationState(propState?: ConfirmationState | null): ConfirmationState | null {
  const fromProp = sanitizeConfirmationState(propState);
  if (fromProp) {
    return fromProp;
  }
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return null;
    }
    const raw = window.sessionStorage.getItem(APP_CONFIG.confirmationStorageKey);
    if (!raw) {
      return null;
    }
    return sanitizeConfirmationState(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function ConfirmationPage({ confirmationState, onNavigate }: ConfirmationPageProps) {
  const { t } = useTranslation();
  const [resolvedState, setResolvedState] = useState<ConfirmationState | null>(() =>
    readTransientConfirmationState(confirmationState),
  );

  useEffect(() => {
    const next = readTransientConfirmationState(confirmationState);
    if (next) {
      setResolvedState(next);
    }
    // Consume the transient handoff now, so a reload of /thank-you stays neutral.
    const clear = () => {
      try {
        if (typeof window !== 'undefined' && window.sessionStorage) {
          window.sessionStorage.removeItem(APP_CONFIG.confirmationStorageKey);
        }
      } catch {
        // Ignore storage errors
      }
    };
    clear();
    return clear;
  }, [confirmationState]);

  function handleBackHome(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    onNavigate('/');
  }

  const titleKey =
    resolvedState?.status === 'submitted'
      ? 'confirm.titleSubmitted'
      : resolvedState?.status === 'queued'
        ? 'confirm.titleQueued'
        : 'confirm.titleNeutral';

  const bodyKey =
    resolvedState?.status === 'submitted'
      ? 'confirm.bodySubmitted'
      : resolvedState?.status === 'queued'
        ? 'confirm.bodyQueued'
        : 'confirm.bodyNeutral';

  return (
    <main id="main-content" className="share-confirm-main">
      <NoIndexGuard />

      <article className="share-confirm-sheet">
        <div className="share-confirm__gold-bar" aria-hidden="true" />

        <div className="share-confirm__header">
          <div className="share-confirm__seal" aria-hidden="true">
            <Icon
              name={resolvedState?.status === 'queued' ? 'schedule' : 'check_circle'}
              size="lg"
            />
          </div>
          <p className="share-confirm__eyebrow">{t('confirm.eyebrow')}</p>
          <h1 className="share-confirm__title">{t(titleKey)}</h1>
          <p data-paper="" className="share-confirm__body">{t(bodyKey)}</p>

          {resolvedState ? (
            <div data-paper="" className="share-confirm__ref-box" role="status">
              <span className="share-confirm__ref-label">{t('confirm.referenceLabel')}:</span>{' '}
              <strong className="share-confirm__ref-code tabular-nums">
                {resolvedState.referenceCode}
              </strong>
            </div>
          ) : null}
        </div>

        <CoordinatorCallButton />

        <NextStepsList />

        <aside data-paper="" className="share-confirm__colophon">
          <div className="share-confirm__colophon-seals">
            <Seal name="doh" size="colophon" alt="Department of Health" />
            <Seal name="philnos" size="colophon" alt="PhilNOS" />
            <Seal name="share" size="colophon" alt={t('seal.shareAlt')} />
            <Seal name="spmc" size="colophon" alt={t('seal.spmcAlt')} />
          </div>
          <p className="share-confirm__colophon-text">{t('colophon.publisher')}</p>
          <p className="share-confirm__colophon-text">{t('masthead.dateline')}</p>
        </aside>

        <footer className="share-confirm__footer">
          <a href={withBase('/')} className="share-confirm__back-link" onClick={handleBackHome}>
            <Icon name="arrow_back" size="sm" />
            <span>{t('confirm.backHome')}</span>
          </a>
        </footer>
      </article>
    </main>
  );
}

export default ConfirmationPage;
