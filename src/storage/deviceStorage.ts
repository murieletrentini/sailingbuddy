/**
 * The single gateway to data kept on this device (see ADR 0001).
 * Later features (e.g. sync) can swap the backend without touching callers.
 */
export interface DeviceStorage {
  read(key: string): string | null
  write(key: string, value: string): void
}

/**
 * Wraps a Web Storage backend. If the browser blocks storage (e.g. some
 * private modes), values are kept in memory for the current session instead.
 */
export function createDeviceStorage(backend: Storage): DeviceStorage {
  const sessionFallback = new Map<string, string>()

  return {
    read(key) {
      if (sessionFallback.has(key)) return sessionFallback.get(key)!
      try {
        return backend.getItem(key)
      } catch {
        return null
      }
    },
    write(key, value) {
      try {
        backend.setItem(key, value)
        sessionFallback.delete(key)
      } catch {
        sessionFallback.set(key, value)
      }
    },
  }
}
