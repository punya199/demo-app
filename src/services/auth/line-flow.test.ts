import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  buildAuthorizeUrl,
  checkLineCallback,
  IPendingLineAuth,
  pkceChallenge,
  startLineAuth,
  takePendingLineAuth,
} from './line-flow'

vi.mock('../../config/app-config', () => ({
  appConfig: () => ({ VITE_LINE_CHANNEL_ID: 'chan' }),
}))

const pending: IPendingLineAuth = {
  mode: 'login',
  state: 'st',
  codeVerifier: 'v'.repeat(86),
  nonce: 'no',
  redirectUri: 'https://app.example/auth/line/callback',
}
const query = (s: string) => new URLSearchParams(s)

describe('pkceChallenge', () => {
  it('matches the RFC 7636 example', async () => {
    await expect(pkceChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')).resolves.toBe(
      'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'
    )
  })
})

describe('buildAuthorizeUrl', () => {
  it('asks for openid profile email with PKCE, a nonce and the friend prompt', () => {
    const url = new URL(buildAuthorizeUrl('chan', pending, 'chal'))
    expect(url.origin + url.pathname).toBe('https://access.line.me/oauth2/v2.1/authorize')
    expect(Object.fromEntries(url.searchParams)).toEqual({
      response_type: 'code',
      client_id: 'chan',
      redirect_uri: pending.redirectUri,
      state: 'st',
      scope: 'openid profile email',
      nonce: 'no',
      code_challenge: 'chal',
      code_challenge_method: 'S256',
      bot_prompt: 'normal',
    })
  })
})

describe('startLineAuth / takePendingLineAuth', () => {
  const assign = vi.fn()
  beforeEach(() => {
    sessionStorage.clear()
    assign.mockReset()
    vi.stubGlobal('location', { origin: 'https://app.example', assign })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('stores the attempt and redirects to LINE with the same state and a long verifier', async () => {
    await startLineAuth('link', 'backend-state')
    const stored = takePendingLineAuth()
    expect(stored).toMatchObject({
      mode: 'link',
      state: 'backend-state',
      redirectUri: 'https://app.example/auth/line/callback',
    })
    expect(stored!.codeVerifier.length).toBeGreaterThanOrEqual(43)
    expect(stored!.codeVerifier.length).toBeLessThanOrEqual(128)
    const url = new URL(assign.mock.calls[0][0] as string)
    expect(url.searchParams.get('state')).toBe('backend-state')
    expect(url.searchParams.get('client_id')).toBe('chan')
  })

  it('makes a fresh random state for login, and the stash can be read only once', async () => {
    await startLineAuth('login')
    const first = takePendingLineAuth()
    expect(first?.state).toMatch(/^[\w-]{20,}$/)
    expect(takePendingLineAuth()).toBeNull()
  })
})

describe('checkLineCallback', () => {
  it('accepts a matching state and returns the code', () => {
    expect(checkLineCallback(query('code=c&state=st'), pending)).toEqual({
      ok: true,
      code: 'c',
      pending,
    })
  })

  it.each([
    ['a state mismatch', query('code=c&state=other'), pending],
    ['a missing state', query('code=c'), pending],
    ['a missing code', query('state=st'), pending],
    ['no stored attempt (reload or foreign link)', query('code=c&state=st'), null],
  ])('rejects %s', (_name, search, stored) => {
    expect(checkLineCallback(search, stored).ok).toBe(false)
  })

  it('reports the user cancelling at LINE', () => {
    const result = checkLineCallback(query('error=access_denied&state=st'), pending)
    expect(result).toEqual({ ok: false, message: 'ยกเลิกการเข้าสู่ระบบด้วย LINE' })
  })
})
