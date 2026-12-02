import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { UserRole } from '../service'
import { RequireRole } from './RequireRole'

let role: UserRole | undefined
vi.mock('../service', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../service')>()),
  useGetMeSuspense: () => ({ data: role ? { user: { role } } : null }),
}))

const renderGuard = () =>
  render(
    <MemoryRouter initialEntries={['/secret']}>
      <Routes>
        <Route path="/" element={<div>home</div>} />
        <Route
          path="/secret"
          element={
            <RequireRole role={UserRole.SUPER_ADMIN}>
              <div>secret</div>
            </RequireRole>
          }
        />
      </Routes>
    </MemoryRouter>
  )

describe('RequireRole', () => {
  afterEach(cleanup)

  it('renders children for a super admin', () => {
    role = UserRole.SUPER_ADMIN
    renderGuard()
    expect(screen.getByText('secret')).toBeTruthy()
  })

  it.each([UserRole.ADMIN, UserRole.USER, undefined])('redirects home for %s', (r) => {
    role = r
    renderGuard()
    expect(screen.queryByText('secret')).toBeNull()
    expect(screen.getByText('home')).toBeTruthy()
  })
})
