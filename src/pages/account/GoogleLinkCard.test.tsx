import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GoogleLinkCard } from './GoogleLinkCard'

const link = vi.fn()
const unlink = vi.fn()
let passwordLoginEnabled: boolean | undefined = true
let googleLoginEnabled: boolean | undefined = true
let status: { linked: boolean; email: string | null } | undefined

vi.mock('../../services/auth/google', () => ({
  useGoogleLinkStatus: () => ({ data: status }),
  useGoogleLink: () => ({ mutate: link, isPending: false }),
  useGoogleUnlink: () => ({ mutate: unlink, isPending: false }),
}))
vi.mock('../../services/auth/config', () => ({
  useAuthConfig: () => ({ data: { passwordLoginEnabled, googleLoginEnabled } }),
}))
vi.mock('../../components/GoogleSignInButton', () => ({
  GoogleSignInButton: ({ onCredential }: { onCredential: (token: string) => void }) => (
    <button onClick={() => onCredential('tok')}>google-button</button>
  ),
}))

describe('GoogleLinkCard', () => {
  afterEach(cleanup)

  beforeEach(() => {
    link.mockReset()
    unlink.mockReset()
    status = { linked: false, email: null }
    passwordLoginEnabled = true
    googleLoginEnabled = true
  })

  it('shows the linked email and an unlink button when linked', () => {
    status = { linked: true, email: 'a@corp.example' }
    render(<GoogleLinkCard />)
    expect(screen.getByText(/a@corp\.example/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /ยกเลิกการผูก/ })).toBeInTheDocument()
    expect(screen.queryByText('google-button')).not.toBeInTheDocument()
  })

  it('does not call the API when the password is empty', () => {
    render(<GoogleLinkCard />)
    fireEvent.click(screen.getByText('google-button'))
    expect(link).not.toHaveBeenCalled()
    expect(screen.getByText('กรุณากรอกรหัสผ่านก่อนผูกบัญชี')).toBeInTheDocument()
  })

  it('links with the Google token and the typed password', () => {
    render(<GoogleLinkCard />)
    fireEvent.change(screen.getByPlaceholderText('รหัสผ่านปัจจุบัน'), { target: { value: 'pw' } })
    fireEvent.click(screen.getByText('google-button'))
    expect(link).toHaveBeenCalledWith({ idToken: 'tok', password: 'pw' }, expect.any(Object))
  })

  it('hides the unlink button when password login is off (nothing to fall back on)', () => {
    status = { linked: true, email: 'a@corp.example' }
    passwordLoginEnabled = false
    render(<GoogleLinkCard />)
    expect(screen.getByText(/a@corp\.example/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /ยกเลิกการผูก/ })).not.toBeInTheDocument()
  })

  it('hides the link form while Google sign-in is off, but keeps an existing link manageable', () => {
    googleLoginEnabled = false
    render(<GoogleLinkCard />)
    expect(screen.queryByText('google-button')).not.toBeInTheDocument()
    cleanup()

    status = { linked: true, email: 'a@corp.example' }
    render(<GoogleLinkCard />)
    expect(screen.getByText('ยกเลิกการผูก')).toBeInTheDocument()
  })
})
