import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LineLinkCard } from './LineLinkCard'

const start = vi.fn()
const unlink = vi.fn()
const startLineAuth = vi.fn()
let passwordLoginEnabled: boolean | undefined = true
let lineLoginEnabled: boolean | undefined = true
let channelId = 'chan'
let status: { linked: boolean; email: string | null } | undefined

vi.mock('../../services/auth/line', () => ({
  useLineLinkStatus: () => ({ data: status }),
  useLineLinkStart: () => ({ mutate: start, isPending: false }),
  useLineUnlink: () => ({ mutate: unlink, isPending: false }),
}))
vi.mock('../../services/auth/line-flow', () => ({
  startLineAuth: (...args: unknown[]) => startLineAuth(...args),
}))
vi.mock('../../services/auth/config', () => ({
  useAuthConfig: () => ({ data: { passwordLoginEnabled, lineLoginEnabled } }),
}))
vi.mock('../../config/app-config', () => ({
  appConfig: () => ({ VITE_LINE_CHANNEL_ID: channelId }),
}))

describe('LineLinkCard', () => {
  afterEach(cleanup)

  beforeEach(() => {
    start.mockReset()
    unlink.mockReset()
    startLineAuth.mockReset()
    status = { linked: false, email: null }
    passwordLoginEnabled = true
    lineLoginEnabled = true
    channelId = 'chan'
  })

  it('shows the linked email and an unlink button when linked', () => {
    status = { linked: true, email: 'a@corp.example' }
    render(<LineLinkCard />)
    expect(screen.getByText(/a@corp\.example/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /ยกเลิกการผูก/ })).toBeInTheDocument()
  })

  it('does not call the API when the password is empty', () => {
    render(<LineLinkCard />)
    fireEvent.click(screen.getByText('ผูกบัญชี LINE'))
    expect(start).not.toHaveBeenCalled()
    expect(screen.getByText('กรุณากรอกรหัสผ่านก่อนผูกบัญชี')).toBeInTheDocument()
  })

  it('checks the password first, then sends the browser to LINE with the one-time state', () => {
    start.mockImplementation((_params, options) => options.onSuccess({ state: 'one-time' }))
    render(<LineLinkCard />)
    fireEvent.change(screen.getByPlaceholderText('รหัสผ่านปัจจุบัน'), { target: { value: 'pw' } })
    fireEvent.click(screen.getByText('ผูกบัญชี LINE'))
    expect(start).toHaveBeenCalledWith({ password: 'pw' }, expect.any(Object))
    expect(startLineAuth).toHaveBeenCalledWith('link', 'one-time')
  })

  it('shows the API error and does not leave for LINE when the password is wrong', () => {
    start.mockImplementation((_params, options) =>
      options.onError({ response: { data: { message: 'รหัสผ่านไม่ถูกต้อง' } } })
    )
    render(<LineLinkCard />)
    fireEvent.change(screen.getByPlaceholderText('รหัสผ่านปัจจุบัน'), { target: { value: 'bad' } })
    fireEvent.click(screen.getByText('ผูกบัญชี LINE'))
    expect(screen.getByText('รหัสผ่านไม่ถูกต้อง')).toBeInTheDocument()
    expect(startLineAuth).not.toHaveBeenCalled()
  })

  it('hides the unlink button when password login is off (nothing to fall back on)', () => {
    status = { linked: true, email: 'a@corp.example' }
    passwordLoginEnabled = false
    render(<LineLinkCard />)
    expect(screen.queryByRole('button', { name: /ยกเลิกการผูก/ })).not.toBeInTheDocument()
  })

  it.each([
    ['LINE sign-in is off', () => (lineLoginEnabled = false)],
    ['no channel id is configured', () => (channelId = '')],
  ])('hides the link form when %s, but keeps an existing link manageable', (_name, setup) => {
    setup()
    const { container } = render(<LineLinkCard />)
    expect(container).toBeEmptyDOMElement()
    cleanup()

    status = { linked: true, email: 'a@corp.example' }
    render(<LineLinkCard />)
    expect(screen.getByText('ยกเลิกการผูก')).toBeInTheDocument()
  })
})
