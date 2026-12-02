import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PageLiff from './PageLiff'

const liffLogin = vi.fn()
const liffLink = vi.fn()
const navigate = vi.fn()
const handled = vi.fn()
const liff = {
  init: vi.fn(),
  isInClient: vi.fn(),
  isLoggedIn: vi.fn(),
  login: vi.fn(),
  getIDToken: vi.fn(),
}
let liffId = 'liff-1'
let me: { user?: { id: string } } | undefined
let lineLoginEnabled: boolean | undefined = true

vi.mock('@line/liff', () => ({ default: liff }))
vi.mock('../../config/app-config', () => ({ appConfig: () => ({ VITE_LIFF_ID: liffId }) }))
vi.mock('../../service', () => ({ useGetMe: () => ({ data: me, isFetched: true }) }))
vi.mock('../../services/auth/config', () => ({
  useAuthConfig: () => ({ data: { lineLoginEnabled }, isError: false, isLoading: false }),
}))
vi.mock('../../services/auth/line', () => ({
  useLineLiffLogin: () => ({ mutate: liffLogin }),
  useLineLiffLink: () => ({ mutate: liffLink, isPending: false }),
}))
// Records where each handler would send the user (`null` = stay on the page).
vi.mock('../../services/auth/use-logged-in', () => ({
  useHandleLoggedIn: (to?: string | null) => (data: unknown) => handled(to, data),
}))
vi.mock('../PasswordLoginForm', () => ({
  PasswordLoginForm: ({ onLoggedIn }: { onLoggedIn: (d: { refreshToken: string }) => void }) => (
    <button onClick={() => onLoggedIn({ refreshToken: 'rt' })}>password-form</button>
  ),
}))
vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useNavigate: () => navigate,
}))

const renderLiff = (url = '/liff/house-rent?x=1') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <PageLiff />
    </MemoryRouter>
  )

describe('PageLiff', () => {
  afterEach(cleanup)
  beforeEach(() => {
    ;[liffLogin, liffLink, navigate, handled, ...Object.values(liff)].forEach((fn) =>
      fn.mockReset()
    )
    liffId = 'liff-1'
    me = undefined
    lineLoginEnabled = true
    liff.init.mockResolvedValue(undefined)
    liff.isInClient.mockReturnValue(true)
    liff.isLoggedIn.mockReturnValue(true)
    liff.getIDToken.mockReturnValue('idt')
  })

  it('goes straight to the target when the app already has a session (the SDK is never loaded)', async () => {
    me = { user: { id: 'u-1' } }
    renderLiff()
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/house-rent?x=1', { replace: true }))
    expect(liff.init).not.toHaveBeenCalled()
  })

  it.each([
    ['no LIFF id is configured', () => (liffId = '')],
    ['LINE sign-in is switched off', () => (lineLoginEnabled = false)],
  ])('falls back to the normal login when %s', async (_name, setup) => {
    setup()
    renderLiff()
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/login', { replace: true }))
    expect(liff.init).not.toHaveBeenCalled()
  })

  it('falls back to the normal login outside the LINE app', async () => {
    liff.isInClient.mockReturnValue(false)
    renderLiff()
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/login', { replace: true }))
    expect(liffLogin).not.toHaveBeenCalled()
  })

  it('inside LINE, signs in with the ID token and then goes to the deep-link target', async () => {
    renderLiff()
    await waitFor(() => expect(liffLogin).toHaveBeenCalled())
    expect(liff.init).toHaveBeenCalledWith({ liffId: 'liff-1' })
    const [params, options] = liffLogin.mock.calls[0]
    expect(params).toEqual({ idToken: 'idt' })
    options.onSuccess({ refreshToken: 'rt' })
    expect(handled).toHaveBeenCalledWith('/house-rent?x=1', { refreshToken: 'rt' })
  })

  it('asks LINE to log in first when the LIFF session is not logged in, and stops there', async () => {
    liff.isLoggedIn.mockReturnValue(false)
    renderLiff()
    await waitFor(() => expect(liff.login).toHaveBeenCalled())
    expect(liffLogin).not.toHaveBeenCalled()
  })

  it('shows an error when the SDK cannot start, with a way to the normal login', async () => {
    liff.init.mockRejectedValue(new Error('boom'))
    renderLiff()
    expect(await screen.findByText('เปิด LINE ไม่สำเร็จ กรุณาลองใหม่')).toBeInTheDocument()
    fireEvent.click(screen.getByText('ไปหน้าเข้าสู่ระบบ'))
    expect(navigate).toHaveBeenCalledWith('/login', { replace: true })
  })

  it('shows the API message for any error other than 403', async () => {
    renderLiff()
    await waitFor(() => expect(liffLogin).toHaveBeenCalled())
    liffLogin.mock.calls[0][1].onError({
      response: { status: 400, data: { message: 'บัญชี LINE นี้ไม่มีอีเมล' } },
    })
    expect(await screen.findByText('บัญชี LINE นี้ไม่มีอีเมล')).toBeInTheDocument()
  })

  describe('a LINE account that is not linked yet (403)', () => {
    const reachLinkStep = async () => {
      renderLiff()
      await waitFor(() => expect(liffLogin).toHaveBeenCalled())
      liffLogin.mock.calls[0][1].onError({ response: { status: 403 } })
      fireEvent.click(await screen.findByText('password-form'))
    }

    it('signs in with the password but stays on the page, then shows the link step', async () => {
      await reachLinkStep()
      expect(handled).toHaveBeenCalledWith(null, { refreshToken: 'rt' })
      expect(await screen.findByText('ผูกบัญชี LINE')).toBeInTheDocument()
    })

    it('links with the ID token and the re-typed password, then goes to the target', async () => {
      await reachLinkStep()
      fireEvent.change(await screen.findByPlaceholderText('รหัสผ่านปัจจุบัน'), {
        target: { value: 'pw' },
      })
      fireEvent.click(screen.getByText('ผูกบัญชี LINE'))
      expect(liffLink).toHaveBeenCalledWith({ idToken: 'idt', password: 'pw' }, expect.any(Object))
      liffLink.mock.calls[0][1].onSuccess()
      expect(navigate).toHaveBeenCalledWith('/house-rent?x=1', { replace: true })
    })

    it('does not call the API with an empty password, and shows a wrong-password error', async () => {
      await reachLinkStep()
      fireEvent.click(await screen.findByText('ผูกบัญชี LINE'))
      expect(liffLink).not.toHaveBeenCalled()
      expect(screen.getByText('กรุณากรอกรหัสผ่านก่อนผูกบัญชี')).toBeInTheDocument()

      fireEvent.change(screen.getByPlaceholderText('รหัสผ่านปัจจุบัน'), {
        target: { value: 'bad' },
      })
      fireEvent.click(screen.getByText('ผูกบัญชี LINE'))
      liffLink.mock.calls[0][1].onError({ response: { data: { message: 'รหัสผ่านไม่ถูกต้อง' } } })
      expect(await screen.findByText('รหัสผ่านไม่ถูกต้อง')).toBeInTheDocument()
      expect(navigate).not.toHaveBeenCalled()
    })
  })
})
