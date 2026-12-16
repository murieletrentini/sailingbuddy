import { describe, expect, it } from 'vitest'
import { createDeviceStorage } from './deviceStorage'

function blockedStorage(): Storage {
  const fail = () => {
    throw new DOMException('Storage is blocked', 'SecurityError')
  }
  return {
    length: 0,
    clear: fail,
    getItem: fail,
    key: fail,
    removeItem: fail,
    setItem: fail,
  }
}

describe('device storage', () => {
  it('returns a value written earlier', () => {
    const storage = createDeviceStorage(localStorage)
    storage.write('theme', 'dark')
    expect(storage.read('theme')).toBe('dark')
  })

  it('keeps values across instances on the same device', () => {
    createDeviceStorage(localStorage).write('theme', 'light')
    expect(createDeviceStorage(localStorage).read('theme')).toBe('light')
  })

  it('returns null for a key never written', () => {
    expect(createDeviceStorage(localStorage).read('theme')).toBeNull()
  })

  it('still works for the session when the browser blocks storage', () => {
    const storage = createDeviceStorage(blockedStorage())
    expect(storage.read('theme')).toBeNull()
    storage.write('theme', 'dark')
    expect(storage.read('theme')).toBe('dark')
  })
})
