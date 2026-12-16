import { describe, expect, it } from 'vitest'
import { isLoginPath } from './app-paths'

describe('isLoginPath', () => {
  it('is true for the login screen and the super admin break-glass page', () => {
    expect(isLoginPath('/login')).toBe(true)
    expect(isLoginPath('/login/admin')).toBe(true)
  })

  it('is true for the password reset page (opened from a link by a logged-out user)', () => {
    expect(isLoginPath('/reset-password')).toBe(true)
  })

  it('is true for the LINE callback and every LIFF page (they sign the visitor in themselves)', () => {
    expect(isLoginPath('/auth/line/callback')).toBe(true)
    expect(isLoginPath('/liff')).toBe(true)
    expect(isLoginPath('/liff/house-rent')).toBe(true)
  })

  it('is false for look-alike paths', () => {
    expect(isLoginPath('/liffy')).toBe(false)
    expect(isLoginPath('/auth/line')).toBe(false)
  })

  it('is false for other pages', () => {
    expect(isLoginPath('/')).toBe(false)
    expect(isLoginPath('/account')).toBe(false)
  })
})
