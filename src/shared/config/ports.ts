import { createContext, useContext, type RefObject } from 'react';

export interface OfflineQueueItemInput {
  readonly requestId: string;
  readonly language: 'en' | 'fil';
  readonly submittedAt: string;
  readonly payload: Record<string, unknown>;
}

export interface ConnectivitySnapshot {
  readonly isOnline: boolean;
  readonly pendingCount: number;
  readonly isSyncing: boolean;
  readonly storageAvailable: boolean;
  readonly lastSyncErrorCode: string | null;
}

export interface OfflineQueuePort {
  getSnapshot(): ConnectivitySnapshot;
  subscribe(listener: (snapshot: ConnectivitySnapshot) => void): () => void;
  enqueue(item: OfflineQueueItemInput): Promise<{ queued: boolean; storageAvailable: boolean }>;
  flush(): Promise<{ syncedCount: number; remainingCount: number }>;
  getPendingCount(): Promise<number>;
}

export type TelemetryLogLevel = 'debug' | 'info' | 'warn' | 'error';

export type TelemetryContextMap = Record<string, string | number | boolean | undefined>;

export interface TelemetryPort {
  init(): void;
  captureError(error: unknown, context?: TelemetryContextMap): void;
  logEvent(level: TelemetryLogLevel, message: string, context?: TelemetryContextMap): void;
  trackMetric(name: string, value: number, context?: TelemetryContextMap): void;
}

export interface MagazineScrollOptions {
  readonly trackRef: RefObject<HTMLElement | null>;
  readonly spreadCount: number;
  readonly activeIndex: number;
  readonly reducedMotion: boolean;
  readonly onSpreadChange: (index: number) => void;
}

export interface MagazineScrollHandle {
  scrollToSpread: (index: number) => void;
  progressRef: RefObject<number>;
}

export type MagazineScrollPort = (options: MagazineScrollOptions) => MagazineScrollHandle;

export interface ConfirmationState {
  readonly status: 'submitted' | 'queued';
  readonly referenceCode: string;
  readonly timestampIso?: string;
}

function getNavigatorOnline(): boolean {
  if (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean') {
    return navigator.onLine;
  }
  return true;
}

export function createNoopOfflineQueuePort(): OfflineQueuePort {
  return {
    getSnapshot(): ConnectivitySnapshot {
      return {
        isOnline: getNavigatorOnline(),
        pendingCount: 0,
        isSyncing: false,
        storageAvailable: true,
        lastSyncErrorCode: null,
      };
    },
    subscribe(listener: (snapshot: ConnectivitySnapshot) => void): () => void {
      if (typeof window === 'undefined') {
        return () => undefined;
      }
      const handleConnectivity = () => {
        listener({
          isOnline: getNavigatorOnline(),
          pendingCount: 0,
          isSyncing: false,
          storageAvailable: true,
          lastSyncErrorCode: null,
        });
      };
      window.addEventListener('online', handleConnectivity);
      window.addEventListener('offline', handleConnectivity);
      return () => {
        window.removeEventListener('online', handleConnectivity);
        window.removeEventListener('offline', handleConnectivity);
      };
    },
    async enqueue(): Promise<{ queued: boolean; storageAvailable: boolean }> {
      return { queued: false, storageAvailable: false };
    },
    async flush(): Promise<{ syncedCount: number; remainingCount: number }> {
      return { syncedCount: 0, remainingCount: 0 };
    },
    async getPendingCount(): Promise<number> {
      return 0;
    },
  };
}

export function createNoopTelemetryPort(): TelemetryPort {
  return {
    init(): void {
      // No-op default until Agent 19 wires telemetry in T011
    },
    captureError(): void {
      // No-op default until Agent 19 wires telemetry in T011
    },
    logEvent(): void {
      // No-op default until Agent 19 wires telemetry in T011
    },
    trackMetric(): void {
      // No-op default until Agent 19 wires telemetry in T011
    },
  };
}

export const noopOfflineQueuePort: OfflineQueuePort = createNoopOfflineQueuePort();
export const noopTelemetryPort: TelemetryPort = createNoopTelemetryPort();

export interface PortsContextValue {
  readonly offlineQueue: OfflineQueuePort;
  readonly telemetry: TelemetryPort;
}

export const PortsContext = createContext<PortsContextValue>({
  offlineQueue: noopOfflineQueuePort,
  telemetry: noopTelemetryPort,
});

export function useOfflineQueuePort(): OfflineQueuePort {
  return useContext(PortsContext).offlineQueue;
}

export function useTelemetryPort(): TelemetryPort {
  return useContext(PortsContext).telemetry;
}
