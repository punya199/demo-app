import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PageLineCallback from './PageLineCallback'

const login = vi.fn()
const link = vi.fn()
const navigate = vi.fn()
const loggedIn = vi.fn()
const toastError = vi.fn()
let pending: unknown

vi.mock('../../services/auth/line', () => ({
  useLineLogin: () => ({ mutate: login }),
  useLineLink: () => ({ mutate: link }),
}))
vi.mock('../../services/auth/line-flow', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../services/auth/line-flow')>()),
  takePendingLineAuth: () => pending,
}))
vi.mock('../../services/auth/use-logged-in', () => ({ useHandleLoggedIn: () => loggedIn }))
vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useNavigate: () => navigate,
}))
vi.mock('antd', async (importOriginal) => ({
  ...(await importOriginal<typeof import('antd')>()),
  message: { error: (text: string) => toastError(text), success: vi.fn() },
}))

const attempt = (mode: 'login' | 'link') => ({
  mode,
  state: 'st',
  codeVerifier: 'v'.repeat(86),
  nonce: 'no',
  redirectUri: 'https://app.example/auth/line/callback',
})
const renderAt = (search: string) =>
  render(
    <MemoryRouter initialEntries={[`/auth/line/callback${search}`]}>
      <PageLineCallback />
    </MemoryRouter>
  )

describe('PageLineCallback', () => {
  afterEach(cleanup)
  beforeEach(() => {
    ;[login, link, navigate, loggedIn, toastError].forEach((fn) => fn.mockReset())
  })

  it('logs in with the code, verifier and nonce (no state sent for login)', () => {
    pending = attempt('login')
    renderAt('?code=c&state=st')
    expect(login).toHaveBeenCalledWith(
      {
        code: 'c',
        codeVerifier: 'v'.repeat(86),
        redirectUri: 'https://app.example/auth/line/callback',
        nonce: 'no',
      },
      expect.objectContaining({ onSuccess: loggedIn })
    )
    expect(link).not.toHaveBeenCalled()
  })

  it('links with the backend state when the attempt was a link', () => {
    pending = attempt('link')
    renderAt('?code=c&state=st')
    expect(link).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'c', state: 'st' }),
      expect.any(Object)
    )
    expect(login).not.toHaveBeenCalled()
  })

  it('a state mismatch calls the API never, and goes back to login with a message', () => {
    pending = attempt('login')
    renderAt('?code=c&state=forged')
    expect(login).not.toHaveBeenCalled()
    expect(toastError).toHaveBeenCalled()
    expect(navigate).toHaveBeenCalledWith('/login', { replace: true })
  })

  it('a cancelled link goes back to the account page', () => {
    pending = attempt('link')
    renderAt('?error=access_denied&state=st')
    expect(link).not.toHaveBeenCalled()
    expect(navigate).toHaveBeenCalledWith('/account', { replace: true })
  })
})
