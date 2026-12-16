import type { TablePaginationConfig } from 'antd'
import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

const MAX_LIMIT = 100

const toPositiveInt = (raw: string | null, fallback: number, max = Infinity) => {
  const n = Number(raw)
  return Number.isInteger(n) && n >= 1 ? Math.min(n, max) : fallback
}

// Keeps a table's page, limit and search text in the URL (?page=2&limit=20&q=alice) so a reload,
// the Back button or a shared link restores the same view. Values equal to their default are left
// out of the URL, other query params are preserved, and bad values fall back to the defaults.
export const useTableQueryParams = ({ defaultLimit = 10 }: { defaultLimit?: number } = {}) => {
  const [params, setParams] = useSearchParams()
  const page = toPositiveInt(params.get('page'), 1)
  const limit = toPositiveInt(params.get('limit'), defaultLimit, MAX_LIMIT)
  const q = params.get('q') ?? ''

  const update = useCallback(
    (next: { page?: number; limit?: number; q?: string }, replace: boolean) => {
      const merged = { page, limit, q, ...next }
      setParams(
        (prev) => {
          const out = new URLSearchParams(prev)
          const put = (key: string, value: string | number, def: string | number) =>
            value === def ? out.delete(key) : out.set(key, String(value))
          put('page', merged.page, 1)
          put('limit', merged.limit, defaultLimit)
          put('q', merged.q.trim() === '' ? '' : merged.q, '')
          return out
        },
        { replace }
      )
    },
    [defaultLimit, limit, page, q, setParams]
  )

  // Searching starts again from page 1. replace: typing shouldn't add a history entry per key.
  const setQ = useCallback((value: string) => update({ q: value, page: 1 }, true), [update])

  // Props for an antd Table. `total` is the row count after filtering, used to pull an
  // out-of-range ?page= (e.g. after deleting the last row of the last page) back inside the data.
  const getPagination = useCallback(
    (total: number): TablePaginationConfig => ({
      current: Math.min(page, Math.max(1, Math.ceil(total / limit))),
      pageSize: limit,
      onChange: (nextPage, nextLimit) =>
        update({ page: nextLimit === limit ? nextPage : 1, limit: nextLimit }, false),
    }),
    [limit, page, update]
  )

  return { page, limit, q, setQ, getPagination }
}
