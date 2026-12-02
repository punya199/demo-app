import { appPath } from '../../config/app-paths'

// Where to go once signed in through LIFF. `liff.line.me/<id>/house-rent?x=1` reaches the app as
// /liff/house-rent?x=1. The path is navigated to in-app, so it must stay a plain internal path:
// no scheme, no protocol-relative `//`, no backslash or dot segments. Anything else, and the
// auth pages themselves (a redirect loop), fall back to home.
const SAFE_PATH = /^\/(?!\/)[\w\-./~%]*$/
const BLOCKED = /^\/(liff|login|auth)(\/|$)/

export const liffTarget = (pathname: string, search: string): string => {
  const prefix = appPath.liff()
  const rest = pathname.startsWith(prefix) ? pathname.slice(prefix.length) : ''
  const path = rest || '/'
  if (!SAFE_PATH.test(path) || path.includes('..') || BLOCKED.test(path)) {
    return appPath.home()
  }
  return `${path}${search.startsWith('?') ? search : ''}`
}
