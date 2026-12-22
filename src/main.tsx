import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

import.meta.glob('./styles/tokens.css', { eager: true });
import.meta.glob('./styles/reset.css', { eager: true });

type AppModule = {
  default?: ComponentType;
  App?: ComponentType;
};

type TelemetryModule = {
  getTelemetryPort?: () => { init?: () => void };
  initTelemetry?: () => void;
};

const appModules = import.meta.glob<AppModule>('./app/App.tsx', { eager: true });
const appModule = appModules['./app/App.tsx'];

const telemetryModules = import.meta.glob<TelemetryModule>('./shared/telemetry/index.ts', {
  eager: true,
});
const telemetryModule = telemetryModules['./shared/telemetry/index.ts'];
telemetryModule?.getTelemetryPort?.().init?.();
telemetryModule?.initTelemetry?.();

if (
  import.meta.env.VITE_FLAG_OFFLINE_SYNC_QUEUE !== 'false' &&
  typeof navigator !== 'undefined' &&
  'serviceWorker' in navigator
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}service-worker.js`).catch(() => undefined);
  });
}

function BootstrapShell() {
  return (
    <main id="main-content">
      <h1>SHARE Eye Donation</h1>
      <p>Preparing application shell.</p>
    </main>
  );
}

const RootApp: ComponentType = appModule?.App ?? appModule?.default ?? BootstrapShell;

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <RootApp />
    </StrictMode>,
  );
}
