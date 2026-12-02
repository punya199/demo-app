import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProfileCard } from './ProfileCard'

const updateNickname = vi.fn()
let me: { user: { username: string; nickname?: string | null } } | undefined

vi.mock('../../service', () => ({ useGetMe: () => ({ data: me }) }))
vi.mock('../../services/user/user.query', () => ({
  useUpdateNickname: () => ({ mutate: updateNickname, isPending: false }),
}))

describe('ProfileCard', () => {
  afterEach(cleanup)
  beforeEach(() => {
    updateNickname.mockReset()
    me = { user: { username: 'alice', nickname: 'Al' } }
  })

  it('shows the username (read-only) and the current nickname', () => {
    render(<ProfileCard />)
    expect(screen.getByDisplayValue('alice')).toBeDisabled()
    expect(screen.getByDisplayValue('Al')).toBeEnabled()
  })

  it('starts the nickname field from the username when there is no nickname', () => {
    me = { user: { username: 'alice', nickname: null } }
    render(<ProfileCard />)
    expect(screen.getAllByDisplayValue('alice')).toHaveLength(2)
  })

  it('saves a trimmed new nickname', () => {
    render(<ProfileCard />)
    fireEvent.change(screen.getByDisplayValue('Al'), { target: { value: '  Mint  ' } })
    fireEvent.click(screen.getByRole('button', { name: /บันทึก/ }))
    expect(updateNickname).toHaveBeenCalledWith({ nickname: 'Mint' }, expect.any(Object))
  })

  it('does not save an empty nickname', () => {
    render(<ProfileCard />)
    fireEvent.change(screen.getByDisplayValue('Al'), { target: { value: '   ' } })
    fireEvent.click(screen.getByRole('button', { name: /บันทึก/ }))
    expect(updateNickname).not.toHaveBeenCalled()
    expect(screen.getByText('กรุณากรอกชื่อเล่น')).toBeInTheDocument()
  })

  it('keeps save disabled while the nickname is unchanged', () => {
    render(<ProfileCard />)
    expect(screen.getByRole('button', { name: /บันทึก/ })).toBeDisabled()
  })
})
