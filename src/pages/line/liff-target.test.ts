import { describe, expect, it } from 'vitest'
import { liffTarget } from './liff-target'

describe('liffTarget', () => {
  it.each([
    ['/liff', '', '/'],
    ['/liff/', '', '/'],
    ['/liff/house-rent', '', '/house-rent'],
    ['/liff/house-rent/overview', '?month=2026-12', '/house-rent/overview?month=2026-12'],
    ['/liff/monster', '?a=1&b=2', '/monster?a=1&b=2'],
  ])('%s%s goes to %s', (pathname, search, expected) => {
    expect(liffTarget(pathname, search)).toBe(expected)
  })

  it.each([
    ['//evil.example'],
    ['/\\evil.example'],
    ['/https://evil.example'],
    ['/../etc/passwd'],
    ['/a/../b'],
    ['/login'],
    ['/auth/line/callback'],
    ['/liff/again'],
    ['/a b'],
  ])('falls back to home for %s', (rest) => {
    expect(liffTarget(`/liff${rest}`, '?x=1')).toBe('/')
  })

  it('home for a pathname that is not under /liff', () => {
    expect(liffTarget('/something', '')).toBe('/')
  })
})
