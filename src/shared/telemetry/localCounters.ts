const counters = new Map<string, number>();

/** In-memory counters for local diagnostics. Never persisted, never sent. */
export function incrementCounter(name: string, by = 1): number {
  const next = (counters.get(name) ?? 0) + by;
  counters.set(name, next);
  return next;
}

export function readCounters(): Record<string, number> {
  return Object.fromEntries(counters);
}
