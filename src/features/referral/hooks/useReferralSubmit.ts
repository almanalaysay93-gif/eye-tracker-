import { useCallback, useEffect, useRef, useState } from 'react';
import {
  APP_CONFIG,
  useOfflineQueuePort,
  useTelemetryPort,
  type ConfirmationState,
} from '@shared/config';
import {
  createRequestId,
  formatReferenceCode,
  normalizeReferralSubmission,
  type ReferralFormValues,
  type ReferralSubmissionPayload,
} from '@shared/domain';
import type { SupportedLanguage } from '@shared/i18n';
import { submitReferralToAppsScript } from '@shared/transport';

export type ReferralSubmitPhase = 'idle' | 'submitting' | 'error';

export type ReferralSubmitErrorKind = 'network' | 'validation' | 'unconfigured';

export interface ReferralSubmitOutcome {
  readonly confirmation: ConfirmationState;
}

export interface ReferralSubmitHandle {
  readonly phase: ReferralSubmitPhase;
  readonly errorKind: ReferralSubmitErrorKind | null;
  submit(values: ReferralFormValues, language: SupportedLanguage): Promise<ReferralSubmitOutcome | null>;
  resetError(): void;
}

function persistConfirmation(state: ConfirmationState): void {
  try {
    window.sessionStorage?.setItem(APP_CONFIG.confirmationStorageKey, JSON.stringify(state));
  } catch {
    // Router state still carries the confirmation.
  }
}

/**
 * Owns submission: one stable requestId per logical referral (reused across retries
 * and offline replay), Apps Script transport, and offline queue handoff.
 */
export function useReferralSubmit(): ReferralSubmitHandle {
  const offlineQueue = useOfflineQueuePort();
  const telemetry = useTelemetryPort();
  const [phase, setPhase] = useState<ReferralSubmitPhase>('idle');
  const [errorKind, setErrorKind] = useState<ReferralSubmitErrorKind | null>(null);
  const requestIdRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  const enqueueOffline = useCallback(
    async (payload: ReferralSubmissionPayload): Promise<boolean> => {
      try {
        const result = await offlineQueue.enqueue({
          requestId: payload.requestId,
          language: payload.language,
          submittedAt: payload.submittedAt,
          payload: { ...payload },
        });
        return result.queued;
      } catch {
        return false;
      }
    },
    [offlineQueue],
  );

  const submit = useCallback(
    async (
      values: ReferralFormValues,
      language: SupportedLanguage,
    ): Promise<ReferralSubmitOutcome | null> => {
      if (inFlightRef.current) {
        return null;
      }
      inFlightRef.current = true;
      setPhase('submitting');
      setErrorKind(null);

      if (!requestIdRef.current) {
        requestIdRef.current = createRequestId();
      }
      const payload = normalizeReferralSubmission(values, {
        requestId: requestIdRef.current,
        language,
      });

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const result = await submitReferralToAppsScript(payload, {
          signal: controller.signal,
          timeoutMs: APP_CONFIG.requestTimeoutMs,
        });

        if (result.ok) {
          const confirmation: ConfirmationState = {
            status: 'submitted',
            referenceCode: result.referenceCode,
            timestampIso: payload.submittedAt,
          };
          persistConfirmation(confirmation);
          telemetry.logEvent('info', 'referral_submitted', { duplicate: result.duplicate });
          requestIdRef.current = null;
          setPhase('idle');
          return { confirmation };
        }

        if (result.code === 'aborted') {
          setPhase('idle');
          return null;
        }

        const canQueue =
          result.code === 'offline' ||
          (typeof navigator !== 'undefined' && navigator.onLine === false) ||
          ((result.code === 'network' || result.code === 'timeout') &&
            typeof navigator !== 'undefined' &&
            navigator.onLine === false);

        if (canQueue && (await enqueueOffline(payload))) {
          const confirmation: ConfirmationState = {
            status: 'queued',
            referenceCode: formatReferenceCode(payload.requestId),
            timestampIso: payload.submittedAt,
          };
          persistConfirmation(confirmation);
          telemetry.logEvent('info', 'referral_queued_offline');
          requestIdRef.current = null;
          setPhase('idle');
          return { confirmation };
        }

        telemetry.logEvent('warn', 'referral_submit_failed', {
          code: result.code,
          serverCode: result.serverCode,
        });
        setErrorKind(
          result.code === 'validation'
            ? 'validation'
            : result.code === 'unconfigured_endpoint'
              ? 'unconfigured'
              : 'network',
        );
        setPhase('error');
        return null;
      } catch (error) {
        telemetry.captureError(error, { area: 'referral_submit' });
        setErrorKind('network');
        setPhase('error');
        return null;
      } finally {
        inFlightRef.current = false;
        abortRef.current = null;
      }
    },
    [enqueueOffline, telemetry],
  );

  const resetError = useCallback(() => {
    setErrorKind(null);
    setPhase('idle');
  }, []);

  return { phase, errorKind, submit, resetError };
}
