import { APP_CONFIG } from '@shared/config';
import {
  formatReferenceCode,
  type ReferralSubmissionPayload,
  type ReferralSubmitFailure,
  type ReferralSubmitResult,
} from '@shared/domain';
import {
  computeRetryDelayMs,
  DEFAULT_RETRY_CONFIG,
  sleepWithAbort,
  type RetryPolicyConfig,
} from './retryPolicy';

export const DEFAULT_APPS_SCRIPT_TIMEOUT_MS = 12_000;

export interface SubmitReferralOptions {
  readonly endpointUrl?: string;
  readonly timeoutMs?: number;
  readonly retryConfig?: RetryPolicyConfig;
  readonly signal?: AbortSignal;
  readonly fetchFn?: typeof fetch;
  readonly sleepFn?: (delayMs: number, signal?: AbortSignal) => Promise<void>;
}

interface AppsScriptJsonBody {
  readonly ok?: unknown;
  readonly code?: unknown;
  readonly referenceCode?: unknown;
  readonly duplicate?: unknown;
  readonly emailQueued?: unknown;
}

function isValidEndpointUrl(rawUrl: string): boolean {
  if (!rawUrl) {
    return false;
  }
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:') {
      return true;
    }
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function isBrowserOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

function sanitizeReferenceCode(candidate: unknown, requestId: string): string {
  if (typeof candidate === 'string' && /^[A-Za-z0-9-]{4,32}$/.test(candidate)) {
    return candidate;
  }
  return formatReferenceCode(requestId);
}

function classifyServerCode(
  serverCode: string | undefined,
  requestId: string,
  status: number,
): ReferralSubmitFailure {
  if (serverCode === 'VALIDATION_ERROR' || serverCode === 'INVALID_JSON') {
    return {
      ok: false,
      code: 'validation',
      retryable: false,
      status,
      serverCode,
      requestId,
    };
  }
  return {
    ok: false,
    code: 'server',
    retryable: true,
    status,
    serverCode,
    requestId,
  };
}

function parseJsonSafely(text: string): AppsScriptJsonBody | null {
  if (!text) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === 'object') {
      return parsed as AppsScriptJsonBody;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Submits a normalized referral payload to Google Apps Script using a CORS-simple
 * text/plain POST with redirect: 'follow', AbortController deadline, and bounded retries.
 * All retries reuse the same client UUID requestId for server-side idempotency.
 */
export async function submitReferralToAppsScript(
  payload: ReferralSubmissionPayload,
  options: SubmitReferralOptions = {},
): Promise<ReferralSubmitResult> {
  const {
    endpointUrl = APP_CONFIG.appsScriptUrl,
    timeoutMs = DEFAULT_APPS_SCRIPT_TIMEOUT_MS,
    retryConfig = DEFAULT_RETRY_CONFIG,
    signal,
    fetchFn = globalThis.fetch,
    sleepFn = sleepWithAbort,
  } = options;

  if (signal?.aborted) {
    return {
      ok: false,
      code: 'aborted',
      retryable: false,
      requestId: payload.requestId,
    };
  }

  const trimmedUrl = endpointUrl.trim();
  if (!isValidEndpointUrl(trimmedUrl)) {
    return {
      ok: false,
      code: 'unconfigured_endpoint',
      retryable: false,
      requestId: payload.requestId,
    };
  }

  if (isBrowserOffline()) {
    return {
      ok: false,
      code: 'offline',
      retryable: true,
      requestId: payload.requestId,
    };
  }

  const maxAttempts = Math.max(1, retryConfig.maxAttempts);
  let lastFailure: ReferralSubmitFailure = {
    ok: false,
    code: 'network',
    retryable: true,
    requestId: payload.requestId,
  };

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    if (signal?.aborted) {
      return {
        ok: false,
        code: 'aborted',
        retryable: false,
        requestId: payload.requestId,
      };
    }

    const attemptController = new AbortController();
    let timedOut = false;

    const handleExternalAbort = () => {
      attemptController.abort('external_abort');
    };
    signal?.addEventListener('abort', handleExternalAbort, { once: true });

    const timeoutHandle = globalThis.setTimeout(() => {
      timedOut = true;
      attemptController.abort('timeout');
    }, timeoutMs);

    let retryAfterHeader: string | null = null;

    try {
      const response = await fetchFn(trimmedUrl, {
        method: 'POST',
        mode: 'cors',
        redirect: 'follow',
        credentials: 'omit',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
        signal: attemptController.signal,
      });

      retryAfterHeader = response.headers?.get?.('Retry-After') ?? null;

      if (response.status === 429) {
        lastFailure = {
          ok: false,
          code: 'server',
          retryable: true,
          status: 429,
          serverCode: 'RATE_LIMITED',
          requestId: payload.requestId,
        };
      } else if (response.status >= 500) {
        lastFailure = {
          ok: false,
          code: 'server',
          retryable: true,
          status: response.status,
          serverCode: `HTTP_${response.status}`,
          requestId: payload.requestId,
        };
      } else if (response.status >= 400) {
        // Zero retries on 4xx client/validation errors (except 429 handled above)
        return {
          ok: false,
          code: 'validation',
          retryable: false,
          status: response.status,
          serverCode: `HTTP_${response.status}`,
          requestId: payload.requestId,
        };
      } else {
        const rawText = await response.text();
        const parsed = parseJsonSafely(rawText);
        if (!parsed) {
          lastFailure = {
            ok: false,
            code: 'server',
            retryable: true,
            status: response.status,
            serverCode: 'MALFORMED_RESPONSE',
            requestId: payload.requestId,
          };
        } else if (parsed.ok === true) {
          return {
            ok: true,
            referenceCode: sanitizeReferenceCode(parsed.referenceCode, payload.requestId),
            duplicate: parsed.duplicate === true,
            emailQueued: parsed.emailQueued === true,
            requestId: payload.requestId,
          };
        } else {
          const serverCode = typeof parsed.code === 'string' ? parsed.code : undefined;
          const failure = classifyServerCode(serverCode, payload.requestId, response.status);
          if (!failure.retryable) {
            return failure;
          }
          lastFailure = failure;
        }
      }
    } catch {
      if (signal?.aborted) {
        return {
          ok: false,
          code: 'aborted',
          retryable: false,
          requestId: payload.requestId,
        };
      }

      if (timedOut) {
        lastFailure = {
          ok: false,
          code: 'timeout',
          retryable: true,
          requestId: payload.requestId,
        };
      } else if (isBrowserOffline()) {
        return {
          ok: false,
          code: 'offline',
          retryable: true,
          requestId: payload.requestId,
        };
      } else {
        lastFailure = {
          ok: false,
          code: 'network',
          retryable: true,
          requestId: payload.requestId,
        };
      }
    } finally {
      globalThis.clearTimeout(timeoutHandle);
      signal?.removeEventListener('abort', handleExternalAbort);
    }

    if (!lastFailure.retryable || attempt >= maxAttempts) {
      break;
    }

    try {
      const delayMs = computeRetryDelayMs(attempt - 1, retryConfig, retryAfterHeader);
      await sleepFn(delayMs, signal);
    } catch {
      return {
        ok: false,
        code: 'aborted',
        retryable: false,
        requestId: payload.requestId,
      };
    }
  }

  return lastFailure;
}
