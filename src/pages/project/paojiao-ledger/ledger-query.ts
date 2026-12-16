import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { apiClient } from '../../../utils/api-client'
import { LedgerData, LedgerEntry, LedgerWage, LedgerWithdrawal } from './ledger-types'

const LEDGER_QUERY_KEY = ['paojiao-ledger']

// 409 means the row changed elsewhere or another save is still running - the backend's message
// says which, in Thai. Anything else gets the caller's generic text.
export const ledgerErrorMessage = (error: unknown, fallback: string): string => {
  if (isAxiosError<{ message?: string }>(error) && error.response?.status === 409) {
    return error.response.data?.message ?? fallback
  }
  return fallback
}

export const useLedgerData = () => {
  return useQuery({
    queryKey: LEDGER_QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<LedgerData>('/paojiao-ledger')
      return data
    },
  })
}

// Every write below refetches even when it fails: a save can time out after the sheet was already
// written, and a refused stale edit needs the fresh rows.
type AddLedgerEntryPayload = Omit<LedgerEntry, 'id' | 'row' | 'rev'>

type LedgerRowRef = { row: number; rev?: string }

export const useAddLedgerEntry = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (entry: AddLedgerEntryPayload) => {
      await apiClient.post('/paojiao-ledger/entries', entry)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: LEDGER_QUERY_KEY }),
  })
}

type AddLedgerWagePayload = Omit<LedgerWage, 'row' | 'rev'>

export const useAddLedgerWage = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (wage: AddLedgerWagePayload) => {
      await apiClient.post('/paojiao-ledger/wages', wage)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: LEDGER_QUERY_KEY }),
  })
}

export const useEditLedgerWage = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ row, rev, wage }: LedgerRowRef & { wage: AddLedgerWagePayload }) => {
      await apiClient.put(`/paojiao-ledger/wages/${row}`, wage, { params: { rev } })
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: LEDGER_QUERY_KEY }),
  })
}

export const useDeleteLedgerWage = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ row, rev }: LedgerRowRef) => {
      await apiClient.delete(`/paojiao-ledger/wages/${row}`, { params: { rev } })
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: LEDGER_QUERY_KEY }),
  })
}

type AddLedgerWithdrawalPayload = Omit<LedgerWithdrawal, 'row' | 'rev'>

export const useAddLedgerWithdrawal = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (withdrawal: AddLedgerWithdrawalPayload) => {
      await apiClient.post('/paojiao-ledger/withdrawals', withdrawal)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: LEDGER_QUERY_KEY }),
  })
}

export const useEditLedgerWithdrawal = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      who,
      row,
      rev,
      withdrawal,
    }: LedgerRowRef & {
      who: string
      withdrawal: Omit<AddLedgerWithdrawalPayload, 'who'>
    }) => {
      await apiClient.put(
        `/paojiao-ledger/withdrawals/${encodeURIComponent(who)}/${row}`,
        withdrawal,
        { params: { rev } }
      )
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: LEDGER_QUERY_KEY }),
  })
}

export const useDeleteLedgerWithdrawal = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ who, row, rev }: LedgerRowRef & { who: string }) => {
      await apiClient.delete(`/paojiao-ledger/withdrawals/${encodeURIComponent(who)}/${row}`, {
        params: { rev },
      })
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: LEDGER_QUERY_KEY }),
  })
}

export const useEditLedgerEntry = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ row, rev, entry }: LedgerRowRef & { entry: AddLedgerEntryPayload }) => {
      await apiClient.put(`/paojiao-ledger/entries/${row}`, entry, { params: { rev } })
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: LEDGER_QUERY_KEY }),
  })
}

// Backend only allows deleting rows after the last closed round (see deleteEntry in
// paojiao-ledger.service.ts) - callers should already be gating the delete UI on that (entry.row
// > data.lastRoundRow) rather than relying on this to fail; the 400 it'd return isn't a great UX.
export const useDeleteLedgerEntry = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ row, rev }: LedgerRowRef) => {
      await apiClient.delete(`/paojiao-ledger/entries/${row}`, { params: { rev } })
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: LEDGER_QUERY_KEY }),
  })
}

export const useSaveLedgerRatio = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (ratio: number) => {
      await apiClient.put('/paojiao-ledger/ratio', { ratio })
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: LEDGER_QUERY_KEY }),
  })
}

export interface LedgerItemRecord {
  id: string
  name: string
  // Rename/delete would 400 server-side for these (calculation logic references them by exact
  // name) - the editor uses this to hide those buttons instead of letting the user hit the error.
  protected: boolean
}

const LEDGER_ITEMS_QUERY_KEY = ['paojiao-ledger-items']

export const useLedgerItems = () => {
  return useQuery({
    queryKey: LEDGER_ITEMS_QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<LedgerItemRecord[]>('/paojiao-ledger/items')
      return data
    },
  })
}

// Item name changes feed the add-entry dropdown (useLedgerData's `items: string[]`) as well as
// the editor's own id-keyed list - both queries need invalidating, not just this one.
const invalidateLedgerItems = (queryClient: ReturnType<typeof useQueryClient>) => {
  queryClient.invalidateQueries({ queryKey: LEDGER_ITEMS_QUERY_KEY })
  queryClient.invalidateQueries({ queryKey: LEDGER_QUERY_KEY })
}

export const useAddLedgerItem = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (name: string) => {
      const { data } = await apiClient.post<LedgerItemRecord>('/paojiao-ledger/items', { name })
      return data
    },
    onSuccess: () => invalidateLedgerItems(queryClient),
  })
}

export const useRenameLedgerItem = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { data } = await apiClient.put<LedgerItemRecord>(`/paojiao-ledger/items/${id}`, {
        name,
      })
      return data
    },
    onSuccess: () => invalidateLedgerItems(queryClient),
  })
}

export const useDeleteLedgerItem = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/paojiao-ledger/items/${id}`)
    },
    onSuccess: () => invalidateLedgerItems(queryClient),
  })
}
