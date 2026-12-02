import { appConfig } from '../../config/app-config'
import { appPath } from '../../config/app-paths'

const AUTHORIZE_URL = 'https://access.line.me/oauth2/v2.1/authorize'
const STORAGE_KEY = 'line-auth'

export interface IPendingLineAuth {
  mode: 'login' | 'link'
  // Compared with the `state` LINE sends back (CSRF). For a link it is the backend's one-time state.
  state: string
  codeVerifier: string
  nonce: string
  redirectUri: string
}

const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

const randomString = (byteLength: number) =>
  toBase64Url(crypto.getRandomValues(new Uint8Array(byteLength)))

export const pkceChallenge = async (verifier: string) =>
  toBase64Url(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)))
  )

export const buildAuthorizeUrl = (
  channelId: string,
  pending: IPendingLineAuth,
  challenge: string
) => {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: channelId,
    redirect_uri: pending.redirectUri,
    state: pending.state,
    // email is required by the backend: a LINE account without one cannot sign in or link.
    scope: 'openid profile email',
    nonce: pending.nonce,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    // Offer to add the Official Account as a friend (needed to message the user later).
    bot_prompt: 'normal',
  })
  return `${AUTHORIZE_URL}?${params}`
}

// Remembers the secrets of this attempt (they never leave the browser until the callback) and
// sends the browser to LINE. `linkState` is set only when linking.
export const startLineAuth = async (mode: IPendingLineAuth['mode'], linkState?: string) => {
  const pending: IPendingLineAuth = {
    mode,
    state: linkState ?? randomString(16),
    // 64 random bytes -> 86 chars, inside PKCE's 43-128.
    codeVerifier: randomString(64),
    nonce: randomString(16),
    redirectUri: `${window.location.origin}${appPath.lineCallback()}`,
  }
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(pending))
  window.location.assign(
    buildAuthorizeUrl(
      appConfig().VITE_LINE_CHANNEL_ID,
      pending,
      await pkceChallenge(pending.codeVerifier)
    )
  )
}

// Reads and removes the attempt, so a reload of the callback page cannot replay it.
export const takePendingLineAuth = (): IPendingLineAuth | null => {
  const raw = sessionStorage.getItem(STORAGE_KEY)
  sessionStorage.removeItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as IPendingLineAuth
  } catch {
    return null
  }
}

export type ILineCallbackResult =
  | { ok: true; code: string; pending: IPendingLineAuth }
  | { ok: false; message: string }

export const checkLineCallback = (
  search: URLSearchParams,
  pending: IPendingLineAuth | null
): ILineCallbackResult => {
  if (search.get('error')) {
    return { ok: false, message: 'ยกเลิกการเข้าสู่ระบบด้วย LINE' }
  }
  const code = search.get('code')
  if (!pending || !code || !search.get('state') || search.get('state') !== pending.state) {
    return { ok: false, message: 'เซสชัน LINE ไม่ถูกต้องหรือหมดอายุ กรุณาลองใหม่' }
  }
  return { ok: true, code, pending }
}
