/// <reference types="vite/client" />

declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  readonly VITE_APPS_SCRIPT_URL?: string;
  readonly VITE_SENTRY_DSN?: string;
  readonly VITE_FLAG_THREE_WEBGL?: string;
  readonly VITE_FLAG_GLIMMER_ANIMATION?: string;
  readonly VITE_FLAG_OFFLINE_SYNC_QUEUE?: string;
  readonly VITE_FLAG_SENTRY_INGEST?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
