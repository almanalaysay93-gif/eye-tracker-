export { CONTACT_CONFIG, type ContactConfig } from './contactConfig';
export { featureFlags, resolveFeatureFlags, type FeatureFlags } from './featureFlags';
export { APP_CONFIG, type AppConfig } from './appConfig';
export { BASE_PATH, stripBase, withBase } from './basePath';
export {
  PortsContext,
  createNoopOfflineQueuePort,
  createNoopTelemetryPort,
  noopOfflineQueuePort,
  noopTelemetryPort,
  useOfflineQueuePort,
  useTelemetryPort,
  type ConfirmationState,
  type ConnectivitySnapshot,
  type MagazineScrollHandle,
  type MagazineScrollOptions,
  type MagazineScrollPort,
  type OfflineQueueItemInput,
  type OfflineQueuePort,
  type PortsContextValue,
  type TelemetryContextMap,
  type TelemetryLogLevel,
  type TelemetryPort,
} from './ports';
