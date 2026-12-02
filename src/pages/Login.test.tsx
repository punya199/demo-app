import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Login from './Login'

let authConfig: {
  data?: { passwordLoginEnabled: boolean; googleLoginEnabled: boolean }
  isError: boolean
}

vi.mock('../services/auth/config', () => ({ useAuthConfig: () => authConfig }))
vi.mock('../service', () => ({ useGetMe: () => ({ data: undefined }) }))
vi.mock('../services/auth/google', () => ({ useGoogleLogin: () => ({ mutate: vi.fn() }) }))
vi.mock('../services/auth/use-logged-in', () => ({ useHandleLoggedIn: () => vi.fn() }))
vi.mock('./PasswordLoginForm', () => ({ PasswordLoginForm: () => <div>password-form</div> }))
vi.mock('../components/GoogleSignInButton', () => ({
  GoogleSignInButton: () => <div>google-button</div>,
}))

const renderLogin = () =>
  render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  )

describe('Login', () => {
  afterEach(cleanup)
  beforeEach(() => {
    authConfig = { data: undefined, isError: false }
  })

  it('shows nothing while the config is loading (never flashes either method)', () => {
    renderLogin()
    expect(screen.queryByText('google-button')).not.toBeInTheDocument()
    expect(screen.queryByText('password-form')).not.toBeInTheDocument()
  })

  it('hides the Google button when Google sign-in is disabled', () => {
    authConfig = { data: { passwordLoginEnabled: true, googleLoginEnabled: false }, isError: false }
    renderLogin()
    expect(screen.queryByText('google-button')).not.toBeInTheDocument()
    expect(screen.getByText('password-form')).toBeInTheDocument()
  })

  it('hides the password form when password login is disabled', () => {
    authConfig = { data: { passwordLoginEnabled: false, googleLoginEnabled: true }, isError: false }
    renderLogin()
    expect(screen.queryByText('password-form')).not.toBeInTheDocument()
    expect(screen.getByText('google-button')).toBeInTheDocument()
  })

  it('shows the password form when password login is enabled', () => {
    authConfig = { data: { passwordLoginEnabled: true, googleLoginEnabled: true }, isError: false }
    renderLogin()
    expect(screen.getByText('password-form')).toBeInTheDocument()
  })

  it('falls back to the form when the config request fails', () => {
    authConfig = { data: undefined, isError: true }
    renderLogin()
    expect(screen.getByText('password-form')).toBeInTheDocument()
    expect(screen.getByText('google-button')).toBeInTheDocument()
  })
})
