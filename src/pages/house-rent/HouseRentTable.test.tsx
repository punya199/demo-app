import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { HouseRentTable } from './HouseRentTable'

const rows = Array.from({ length: 12 }, (_, i) => ({
  id: `h${i}`,
  name: `rent ${i}`,
  rents: [],
  members: [],
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}))

vi.mock('./house-rent-service', () => ({
  useGetHouseRentList: () => ({ data: { houseRents: rows }, isLoading: false }),
  useGetUserOptions: () => ({ data: { options: [] } }),
}))
vi.mock('./HouseRentActions', () => ({ HouseRentActions: () => null }))

describe('HouseRentTable sequence number', () => {
  // jsdom has no matchMedia, which antd's Table calls.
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
  afterEach(cleanup)

  const firstColumn = () =>
    screen
      .getAllByRole('row')
      .slice(1)
      .map((row) => within(row).getAllByRole('cell')[0].textContent)

  const renderAt = (url: string) =>
    render(
      <MemoryRouter initialEntries={[url]}>
        <HouseRentTable title="t" />
      </MemoryRouter>
    )

  it('opens on the page named in the URL and keeps counting from there', () => {
    renderAt('/house-rent?page=2')
    expect(firstColumn()).toEqual(['11', '12'])
  })

  it('pulls an out-of-range page back to the last page', () => {
    renderAt('/house-rent?page=99')
    expect(firstColumn()).toEqual(['11', '12'])
  })

  it('continues the numbering on the next page instead of restarting at 1', () => {
    renderAt('/house-rent')
    expect(firstColumn()).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'])

    fireEvent.click(screen.getByTitle('2'))
    expect(firstColumn()).toEqual(['11', '12'])
  })
})
