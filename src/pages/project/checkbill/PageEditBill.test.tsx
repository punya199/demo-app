import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../../utils/api-client'
import { useCheckBillStore } from './check-bill-store'
import { SaveBody } from './CheckBill'
import PageCreateBill from './PageCreateBill'
import PageEditBill from './PageEditBill'

vi.mock('../../../service', () => ({
  UserRole: { ADMIN: 'admin' },
  useGetMe: () => ({ data: { user: { id: 'u1', role: 'admin' } }, isPending: false }),
}))
vi.mock('../../../utils/helper', () => ({ checkRole: () => true }))
vi.mock('../../../utils/api-client', () => ({
  apiClient: { get: vi.fn(), put: vi.fn(), post: vi.fn() },
}))
vi.mock('./CheckBill', () => {
  const FakeCheckBill = ({ onSave }: { onSave: (body: SaveBody) => void }) => {
    const title = useCheckBillStore((state) => state.title)
    return (
      <div>
        <span>title:{title}</span>
        <button onClick={() => onSave({ title: 'new', items: [], friends: [] })}>save</button>
      </div>
    )
  }
  return { default: FakeCheckBill }
})

const billResponse = (title: string) => ({
  data: { bill: { id: 'b1', title, items: [], friends: [] } },
})

const renderPage = (path: string, cachedTitle?: string) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: 0, staleTime: 5 * 60 * 1000 } },
  })
  client.setQueryData(['BillList'], { bills: [] })
  if (cachedTitle) client.setQueryData(['BillList', 'b1'], billResponse(cachedTitle).data)
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/edit/:billId" element={<PageEditBill />} />
          <Route path="/create" element={<PageCreateBill />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
  return client
}

describe('bill pages', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    useCheckBillStore.setState({ title: '', items: [], friends: [] })
  })
  afterEach(cleanup)

  it('opens with the latest bill, never the cached one', async () => {
    let resolve: (value: unknown) => void = () => {}
    vi.mocked(apiClient.get).mockReturnValue(new Promise((r) => (resolve = r)))
    renderPage('/edit/b1', 'old')
    expect(screen.queryByText(/^title:/)).not.toBeInTheDocument()
    resolve(billResponse('latest'))
    expect(await screen.findByText('title:latest')).toBeInTheDocument()
  })

  it('shows an error with a working retry when loading fails', async () => {
    vi.mocked(apiClient.get)
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(billResponse('latest'))
    renderPage('/edit/b1')
    expect(await screen.findByText('โหลดบิลไม่สำเร็จ')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'ลองใหม่' }))
    expect(await screen.findByText('title:latest')).toBeInTheDocument()
  })

  it('says the bill is gone when the server has no such bill', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: { bill: null } })
    renderPage('/edit/b1')
    expect(await screen.findByText('ไม่พบบิลนี้')).toBeInTheDocument()
  })

  it('marks the list stale and keeps the edits in progress after saving', async () => {
    vi.mocked(apiClient.get).mockResolvedValue(billResponse('server'))
    vi.mocked(apiClient.put).mockResolvedValue({})
    const client = renderPage('/edit/b1')
    await screen.findByText('title:server')
    useCheckBillStore.setState({ title: 'typing' })
    await userEvent.click(screen.getByRole('button', { name: 'save' }))
    await waitFor(() => expect(client.getQueryState(['BillList'])?.isInvalidated).toBe(true))
    await waitFor(() => expect(apiClient.get).toHaveBeenCalledTimes(2))
    expect(screen.getByText('title:typing')).toBeInTheDocument()
  })

  it('marks the list stale after creating a bill', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({})
    const client = renderPage('/create')
    await userEvent.click(screen.getByRole('button', { name: 'save' }))
    await waitFor(() => expect(client.getQueryState(['BillList'])?.isInvalidated).toBe(true))
  })
})
