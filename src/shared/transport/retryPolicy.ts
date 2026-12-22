import type { ReferralTransportErrorCode } from '@shared/domain';

export interface RetryPolicyConfig {
  readonly maxAttempts: number;
  readonly baseDelayMs: number;
  readonly maxDelayMs: number;
  readonly jitterMaxMs: number;
}

export const DEFAULT_RETRY_CONFIG: RetryPolicyConfig = Object.freeze({
  maxAttempts: 3,
  baseDelayMs: 1000,
  maxDelayMs: 4000,
  jitterMaxMs: 400,
});

const MAX_RETRY_AFTER_MS = 10_000;

export function parseRetryAfterMs(headerValue?: string | null): number | null {
  if (!headerValue) {
    return null;
  }
  const trimmed = headerValue.trim();
  if (/^\d+$/.test(trimmed)) {
    const seconds = Number.parseInt(trimmed, 10);
    if (Number.isFinite(seconds) && seconds >= 0) {
      return Math.min(seconds * 1000, MAX_RETRY_AFTER_MS);
    }
  }
  const targetMs = Date.parse(trimmed);
  if (Number.isFinite(targetMs)) {
    const delta = targetMs - Date.now();
    if (delta > 0) {
      return Math.min(delta, MAX_RETRY_AFTER_MS);
    }
  }
  return null;
}

/**
 * Computes bounded exponential backoff with uniform jitter.
 * retryAttemptIndex is 0 for the first retry after attempt 1 fails.
 */
export function computeRetryDelayMs(
  retryAttemptIndex: number,
  config: RetryPolicyConfig = DEFAULT_RETRY_CONFIG,
  retryAfterHeader?: string | null,
  randomFn: () => number = Math.random,
): number {
  const retryAfterMs = parseRetryAfterMs(retryAfterHeader);
  const jitter = Math.max(0, Math.round(randomFn() * config.jitterMaxMs));
  if (retryAfterMs !== null) {
    return Math.min(retryAfterMs + jitter, MAX_RETRY_AFTER_MS);
  }
  const exponential = Math.min(config.baseDelayMs * 2 ** retryAttemptIndex, config.maxDelayMs);
  return exponential + jitter;
}

/**
 * Only transient errors (timeout, network, server 5xx/429/LOCK_BUSY) are retryable.
 * Validation, unconfigured endpoint, and aborted requests must never retry.
 */
export function isRetryableTransportError(
  code: ReferralTransportErrorCode,
  httpStatus?: number,
): boolean {
  if (code === 'timeout' || code === 'network' || code === 'server') {
    return true;
  }
  if (httpStatus === 429) {
    return true;
  }
  return false;
}

export function createAbortError(): Error {
  const error = new Error('Request aborted');
  error.name = 'AbortError';
  return error;
}

/**
 * Resolves after delayMs or rejects immediately when signal aborts.
 */
export function sleepWithAbort(delayMs: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }
  return new Promise((resolve, reject) => {
    const timer = globalThis.setTimeout(() => {
      signal?.removeEventListener('abort', handleAbort);
      resolve();
    }, delayMs);

    function handleAbort() {
      globalThis.clearTimeout(timer);
      reject(createAbortError());
    }

    signal?.addEventListener('abort', handleAbort, { once: true });
  });
}
