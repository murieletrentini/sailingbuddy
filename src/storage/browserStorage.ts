import { createDeviceStorage } from './deviceStorage'

function blocked(): Storage {
  const fail = () => {
    throw new DOMException('Storage is not available', 'SecurityError')
  }
  return { length: 0, clear: fail, getItem: fail, key: fail, removeItem: fail, setItem: fail }
}

function localStorageOrBlocked(): Storage {
  try {
    // Accessing localStorage itself can throw when the browser blocks it.
    return window.localStorage
  } catch {
    return blocked()
  }
}

/** The app's device storage, backed by the browser's localStorage. */
export const deviceStorage = createDeviceStorage(localStorageOrBlocked())
