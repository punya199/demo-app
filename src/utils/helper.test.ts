import { describe, expect, it } from 'vitest'
import { UserRole } from '../service'
import { checkRole, getDisplayName, hashToHsl, randomColor, stringToHash } from './helper'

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

describe('stringToHash', () => {
  it('is 0 for an empty string and stable for the same input', () => {
    expect(stringToHash('')).toBe(0)
    expect(stringToHash('somchai')).toBe(stringToHash('somchai'))
  })

  it('keeps the original ASCII results', () => {
    expect(stringToHash('A')).toBe(65)
    expect(stringToHash('AB')).toBe(66 + 65 * 31)
  })

  it('hashes Thai text by code point and tells names apart', () => {
    expect(stringToHash('ก')).toBe(0x0e01)
    expect(stringToHash('สมชาย')).not.toBe(stringToHash('สมหญิง'))
  })

  it('treats an emoji (outside the BMP) as one code point, not two surrogates', () => {
    expect(stringToHash('😀')).toBe(0x1f600)
    expect(stringToHash('a😀b')).toBe(stringToHash('a😀b'))
  })

  it('always returns a finite integer, also for long mixed input', () => {
    const hash = stringToHash('ผู้ใช้ 😀 user@example.com'.repeat(50))
    expect(Number.isInteger(hash)).toBe(true)
  })
})

describe('hashToHsl / randomColor', () => {
  const hueOf = (color: string) => Number(/hsl\((\d+),/.exec(color)?.[1])
  const gap = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b))

  it('maps a hash to a fully saturated hsl colour with a hue in 0..359', () => {
    expect(hashToHsl(0)).toBe('hsl(0, 100%, 50%)')
    for (const hash of [1, -1, 725, -2147483648, 2147483647]) {
      const hue = hueOf(hashToHsl(hash))
      expect(hue).toBeGreaterThanOrEqual(0)
      expect(hue).toBeLessThan(360)
    }
  })

  it('gives the same colour for the same Thai or ASCII name', () => {
    expect(randomColor('สมชาย')).toBe(randomColor('สมชาย'))
    expect(randomColor('somchai')).toBe(hashToHsl(stringToHash('somchai')))
  })

  it.each([
    ['ASCII', ['user1', 'user2', 'user3', 'user4', 'user5', 'user6', 'user7', 'user8']],
    ['Thai', ['สมชาย1', 'สมชาย2', 'สมชาย3', 'สมชาย4', 'สมชาย5', 'สมชาย6', 'สมชาย7', 'สมชาย8']],
  ])('names that differ by one character get clearly different hues (%s)', (_label, names) => {
    const hues = names.map((name) => hueOf(randomColor(name)))
    for (let i = 0; i < hues.length; i++) {
      for (let j = i + 1; j < hues.length; j++) {
        expect(gap(hues[i], hues[j])).toBeGreaterThanOrEqual(20)
      }
    }
  })
})
