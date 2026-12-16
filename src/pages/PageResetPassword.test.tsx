import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import PageResetPassword from './PageResetPassword'

const mutate = vi.fn()
vi.mock('../services/user/user.query', () => ({
  useResetPassword: () => ({ mutate, isPending: false, error: null }),
}))

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <PageResetPassword />
    </MemoryRouter>
  )

describe('PageResetPassword', () => {
  // jsdom has no matchMedia, which antd's responsive hooks call.
  beforeAll(() => {
    window.matchMedia ??= ((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })) as unknown as typeof window.matchMedia
  })
  afterEach(() => {
    cleanup()
    mutate.mockReset()
  })

  it('shows an error and no form when the link has no token', () => {
    renderAt('/reset-password')
    expect(screen.getByText('ลิงก์ไม่ถูกต้อง')).toBeInTheDocument()
    expect(screen.queryByLabelText('รหัสผ่านใหม่')).not.toBeInTheDocument()
  })

  it('blocks submit when the passwords differ', async () => {
    renderAt('/reset-password?token=abc')
    fireEvent.change(screen.getByLabelText('รหัสผ่านใหม่'), { target: { value: 'secret1' } })
    fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่านใหม่'), { target: { value: 'secret2' } })
    fireEvent.click(screen.getByRole('button', { name: /บันทึกรหัสผ่านใหม่/ }))
    expect(await screen.findByText('รหัสผ่านไม่ตรงกัน')).toBeInTheDocument()
    expect(mutate).not.toHaveBeenCalled()
  })

  it('submits the token from the URL with the new password', async () => {
    renderAt('/reset-password?token=abc')
    fireEvent.change(screen.getByLabelText('รหัสผ่านใหม่'), { target: { value: 'secret1' } })
    fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่านใหม่'), { target: { value: 'secret1' } })
    fireEvent.click(screen.getByRole('button', { name: /บันทึกรหัสผ่านใหม่/ }))
    await waitFor(() =>
      expect(mutate).toHaveBeenCalledWith(
        { token: 'abc', newPassword: 'secret1' },
        expect.any(Object)
      )
    )
  })
})
