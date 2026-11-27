import { registrationStorageKey } from './registrationStorage'

export function registrationLockAvailable(): boolean {
  return typeof navigator.locks?.request === 'function'
}

export function withRegistrationLock<T>(studentId: string, operation: () => T): Promise<T> {
  if (!registrationLockAvailable()) {
    return Promise.reject(new Error('Cross-tab registration locking is unavailable'))
  }
  return navigator.locks.request(registrationStorageKey(studentId), { mode: 'exclusive' }, operation)
}
