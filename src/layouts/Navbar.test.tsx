import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Navbar from './Navbar'

let role = 'SUPER_ADMIN'

// jsdom has no matchMedia, which antd's Drawer/Menu need
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
})) as unknown as typeof window.matchMedia

vi.mock('../service', () => ({
  UserRole: { SUPER_ADMIN: 'SUPER_ADMIN' },
  useGetMe: () => ({ data: { user: { id: 1, username: 'alice', role } } }),
  usePermissionRouteAllow: () => false,
}))
vi.mock('../utils/helper', () => ({
  checkRole: (required: string, actual: string) => required === actual,
  getDisplayName: () => 'alice',
  sleep: async () => {},
}))
vi.mock('../utils/responsive-helper', () => ({ useScreen: () => ({ lg: true }) }))
vi.mock('../components/magicui/typing-animation', () => ({ TypingAnimation: () => null }))
vi.mock('./ChangePasswordModal', () => ({ ChangePasswordModal: () => null }))

const openUserMenu = async () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    </QueryClientProvider>
  )
  fireEvent.click(screen.getByRole('button', { name: /alice/ }))
  await screen.findByText('Account')
}

describe('Navbar user menu', () => {
  afterEach(cleanup)

  it('shows App Config for super admins', async () => {
    role = 'SUPER_ADMIN'
    await openUserMenu()
    expect(screen.getByText('App Config')).toBeTruthy()
  })

  it('hides App Config for other roles', async () => {
    role = 'USER'
    await openUserMenu()
    expect(screen.queryByText('App Config')).toBeNull()
  })
})
