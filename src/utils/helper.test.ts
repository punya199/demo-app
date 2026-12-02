import { describe, expect, it } from 'vitest'
import { UserRole } from '../service'
import { checkRole, getDisplayName } from './helper'

describe('checkRole', () => {
  it('returns false when the user has no role', () => {
    expect(checkRole(UserRole.USER, undefined)).toBe(false)
  })

  it('returns true when the user role matches the required role', () => {
    expect(checkRole(UserRole.USER, UserRole.USER)).toBe(true)
  })

  it('returns false when the user role is below the required role', () => {
    expect(checkRole(UserRole.ADMIN, UserRole.USER)).toBe(false)
  })

  it('returns true when the user role is above the required role', () => {
    expect(checkRole(UserRole.USER, UserRole.SUPER_ADMIN)).toBe(true)
  })

  it('returns false when a super admin requirement is checked against an admin', () => {
    expect(checkRole(UserRole.SUPER_ADMIN, UserRole.ADMIN)).toBe(false)
  })
})

describe('getDisplayName', () => {
  it('prefers the nickname', () => {
    expect(getDisplayName({ username: 'alice', nickname: 'Al' })).toBe('Al')
  })

  it('falls back to the username when the nickname is missing, null or blank', () => {
    expect(getDisplayName({ username: 'alice' })).toBe('alice')
    expect(getDisplayName({ username: 'alice', nickname: null })).toBe('alice')
    expect(getDisplayName({ username: 'alice', nickname: '   ' })).toBe('alice')
  })
})
