export interface AppConfig {
  readonly appsScriptUrl: string;
  readonly sentryDsn: string;
  readonly appVersion: string;
  readonly languageStorageKey: string;
  readonly draftStorageKey: string;
  readonly confirmationStorageKey: string;
  readonly requestTimeoutMs: number;
}

export const APP_CONFIG: AppConfig = Object.freeze({
  appsScriptUrl: (import.meta.env.VITE_APPS_SCRIPT_URL ?? '').trim(),
  sentryDsn: (import.meta.env.VITE_SENTRY_DSN ?? '').trim(),
  appVersion: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.1.0',
  languageStorageKey: 'share_eye_lang',
  draftStorageKey: 'share_eye_draft_v1',
  confirmationStorageKey: 'share_eye_confirmation_v1',
  requestTimeoutMs: 15_000,
});
