export interface FeatureFlags {
  readonly threeWebgl: boolean;
  readonly glimmerAnimation: boolean;
  readonly offlineSyncQueue: boolean;
  readonly sentryIngest: boolean;
}

function parseBooleanFlag(rawValue: string | undefined, defaultValue: boolean): boolean {
  if (rawValue === undefined) {
    return defaultValue;
  }
  const normalized = rawValue.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1' || normalized === 'yes') {
    return true;
  }
  if (normalized === 'false' || normalized === '0' || normalized === 'no') {
    return false;
  }
  return defaultValue;
}

export function resolveFeatureFlags(): FeatureFlags {
  const env = import.meta.env;
  const sentryFlagEnabled = parseBooleanFlag(env.VITE_FLAG_SENTRY_INGEST, false);
  const hasSentryDsn = Boolean(env.VITE_SENTRY_DSN?.trim());

  return Object.freeze({
    threeWebgl: parseBooleanFlag(env.VITE_FLAG_THREE_WEBGL, true),
    glimmerAnimation: parseBooleanFlag(env.VITE_FLAG_GLIMMER_ANIMATION, true),
    offlineSyncQueue: parseBooleanFlag(env.VITE_FLAG_OFFLINE_SYNC_QUEUE, true),
    sentryIngest: sentryFlagEnabled && hasSentryDsn,
  });
}

export const featureFlags: FeatureFlags = resolveFeatureFlags();
