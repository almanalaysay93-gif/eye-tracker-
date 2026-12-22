import { useMemo, type ReactNode } from 'react';
import {
  PortsContext,
  noopOfflineQueuePort,
  noopTelemetryPort,
  type OfflineQueuePort,
  type TelemetryPort,
} from '@shared/config';
import { LanguageProvider } from '@shared/i18n';

interface OfflinePortModule {
  readonly offlineQueuePort?: OfflineQueuePort;
  readonly getOfflineQueuePort?: () => OfflineQueuePort;
}

interface TelemetryPortModule {
  readonly telemetryPort?: TelemetryPort;
  readonly getTelemetryPort?: () => TelemetryPort;
}

const offlineModules = import.meta.glob<OfflinePortModule>('../shared/offline/index.ts', {
  eager: true,
});
const telemetryModules = import.meta.glob<TelemetryPortModule>('../shared/telemetry/index.ts', {
  eager: true,
});

function resolveOfflinePort(): OfflineQueuePort {
  const mod = offlineModules['../shared/offline/index.ts'];
  return mod?.offlineQueuePort ?? mod?.getOfflineQueuePort?.() ?? noopOfflineQueuePort;
}

function resolveTelemetryPort(): TelemetryPort {
  const mod = telemetryModules['../shared/telemetry/index.ts'];
  return mod?.telemetryPort ?? mod?.getTelemetryPort?.() ?? noopTelemetryPort;
}

export interface AppProvidersProps {
  readonly children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const ports = useMemo(
    () => ({
      offlineQueue: resolveOfflinePort(),
      telemetry: resolveTelemetryPort(),
    }),
    [],
  );

  return (
    <PortsContext.Provider value={ports}>
      <LanguageProvider>{children}</LanguageProvider>
    </PortsContext.Provider>
  );
}
