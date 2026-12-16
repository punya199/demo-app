import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { useTableQueryParams } from './use-table-query-params'

const setup = (url: string, defaultLimit?: number) =>
  renderHook(() => ({ t: useTableQueryParams({ defaultLimit }), loc: useLocation() }), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
    ),
  })

describe('useTableQueryParams', () => {
  it('reads page, limit and q from the URL', () => {
    const { result } = setup('/x?page=3&limit=20&q=alice')
    expect(result.current.t).toMatchObject({ page: 3, limit: 20, q: 'alice' })
  })

  it('falls back to the defaults for missing or bad values and caps limit at 100', () => {
    expect(setup('/x').result.current.t).toMatchObject({ page: 1, limit: 10, q: '' })
    expect(setup('/x?page=0&limit=-5').result.current.t).toMatchObject({ page: 1, limit: 10 })
    expect(setup('/x?page=abc&limit=1.5').result.current.t).toMatchObject({ page: 1, limit: 10 })
    expect(setup('/x?limit=5000').result.current.t.limit).toBe(100)
    expect(setup('/x', 25).result.current.t.limit).toBe(25)
  })

  it('writes changes to the URL, leaving defaults and other params out or intact', () => {
    const { result } = setup('/x?tab=a')
    act(() => result.current.t.getPagination(50).onChange?.(2, 10))
    expect(result.current.loc.search).toBe('?tab=a&page=2')
    act(() => result.current.t.getPagination(50).onChange?.(1, 10))
    expect(result.current.loc.search).toBe('?tab=a')
  })

  it('goes back to page 1 when the search text or the page size changes', () => {
    const { result } = setup('/x?page=3')
    act(() => result.current.t.setQ('bob'))
    expect(result.current.loc.search).toBe('?q=bob')

    act(() => result.current.t.getPagination(500).onChange?.(4, 10))
    act(() => result.current.t.getPagination(500).onChange?.(4, 50))
    expect(result.current.loc.search).toBe('?q=bob&limit=50')
  })

  it('clears q from the URL when the search is emptied or only spaces', () => {
    const { result } = setup('/x?q=bob')
    act(() => result.current.t.setQ('  '))
    expect(result.current.loc.search).toBe('')
  })

  it('clamps an out-of-range page to the last page of the data', () => {
    const { result } = setup('/x?page=99&limit=10')
    expect(result.current.t.getPagination(25).current).toBe(3)
    expect(result.current.t.getPagination(0).current).toBe(1)
  })
})
