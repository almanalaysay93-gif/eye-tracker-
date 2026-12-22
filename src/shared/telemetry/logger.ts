import type { TelemetryContextMap, TelemetryLogLevel } from '../config/ports';
import { scrubValue } from './piiScrubber';

const LEVEL_ORDER: Record<TelemetryLogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 };
const MIN_LEVEL: TelemetryLogLevel = import.meta.env.DEV ? 'debug' : 'warn';

/** Structured console logger. Context is scrubbed; production logs warn and error only. */
export function log(level: TelemetryLogLevel, message: string, context?: TelemetryContextMap): void {
  if (LEVEL_ORDER[level] < LEVEL_ORDER[MIN_LEVEL]) {
    return;
  }
  const entry = { level, message, ...(context ? { context: scrubValue(context) } : {}) };
  const sink = level === 'error' ? console.error : level === 'warn' ? console.warn : console.info;
  sink('[share-eye]', JSON.stringify(entry));
}
