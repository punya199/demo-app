import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, AxiosResponse } from 'axios'
import { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../../utils/api-client'
import { LedgerData, LedgerEntry } from './ledger-types'
import PageLedgerEntries from './PageLedgerEntries'
import PageLedgerShare from './PageLedgerShare'
import PageLedgerWages from './PageLedgerWages'
import { PaojiaoLedgerShell } from './PaojiaoLedgerShell'

vi.mock('../../../utils/api-client', () => ({
  apiClient: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}))

const makeEntry = (n: number): LedgerEntry => ({
  id: n,
  row: n + 4,
  rev: `rev-${n}`,
  date: '2026-07-10',
  item: n <= 10 ? 'ขาย กาก' : 'อื่นๆ',
  inCash: 1,
  inBank: 0,
  outCash: 0,
  outBank: 0,
  note: `note-${n}`,
})

const ledger = (over: Partial<LedgerData> = {}): LedgerData => ({
  opening: { cash: 0, bank: 0, priorProfit: 1000, priorWithdraw: { น้าปุ้ม: 0, ปัญญา: 0 } },
  startDate: '2026-07-01',
  lastRoundRow: 0,
  entries: Array.from({ length: 120 }, (_, i) => makeEntry(i + 1)),
  rounds: [],
  withdrawals: [],
  wages: [],
  items: ['ขาย กาก', 'อื่นๆ'],
  ratio: 60,
  ...over,
})

const mockLedger = (data: LedgerData) =>
  vi
    .mocked(apiClient.get)
    .mockImplementation((url) =>
      Promise.resolve({ data: url === '/paojiao-ledger/items' ? [] : data })
    )

const renderPage = async (page: ReactNode, data = ledger()) => {
  mockLedger(data)
  const client = new QueryClient({ defaultOptions: { queries: { retry: 0 } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <PaojiaoLedgerShell>{page}</PaojiaoLedgerShell>
      </MemoryRouter>
    </QueryClientProvider>
  )
  await screen.findByRole('heading', { level: 1 })
}

const table = () =>
  within(document.querySelector<HTMLElement>('.paojiao-ledger-table-desktop') as HTMLElement)

describe('paojiao ledger pages', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    Element.prototype.scrollIntoView = vi.fn()
    // jsdom has no matchMedia, which antd's Pagination needs.
    window.matchMedia = () =>
      ({
        matches: false,
        addListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        removeListener: () => {},
      }) as unknown as MediaQueryList
  })
  afterEach(cleanup)

  it('shows 50 entries per page, with totals for all of them', async () => {
    await renderPage(<PageLedgerEntries />)
    expect(table().getAllByText(/^note-/)).toHaveLength(50)
    expect(table().getByText('note-120')).toBeInTheDocument()
    expect(table().getByText('120 รายการ')).toBeInTheDocument()

    fireEvent.click(screen.getByTitle('3'))
    expect(table().getAllByText(/^note-/)).toHaveLength(20)
    expect(table().getByText('note-1')).toBeInTheDocument()

    // Filtering from a later page goes back to the first one.
    fireEvent.click(screen.getByRole('button', { name: 'ขาย กาก' }))
    expect(table().getAllByText(/^note-/)).toHaveLength(10)
  })

  it('reports an entry as saved only after the server accepts it', async () => {
    let resolve: (value: unknown) => void = () => {}
    vi.mocked(apiClient.post).mockReturnValue(new Promise((r) => (resolve = r)))
    await renderPage(<PageLedgerEntries />)
    const amount = screen.getByLabelText('เข้า · เงินสด')
    await userEvent.type(amount, '500')
    await userEvent.click(screen.getByRole('button', { name: 'บันทึกรายการ' }))

    expect(await screen.findByRole('button', { name: 'กำลังบันทึก...' })).toBeDisabled()
    expect(screen.queryByText(/^บันทึกแล้ว/)).not.toBeInTheDocument()
    resolve({})
    expect(await screen.findByText('บันทึกแล้ว · 500 บาท')).toBeInTheDocument()
    expect(amount).toHaveValue(null)
  })

  it('keeps the typed entry and warns when saving fails', async () => {
    vi.mocked(apiClient.post).mockRejectedValue(new Error('network'))
    await renderPage(<PageLedgerEntries />)
    const amount = screen.getByLabelText('เข้า · เงินสด')
    await userEvent.type(amount, '700')
    await userEvent.click(screen.getByRole('button', { name: 'บันทึกรายการ' }))
    expect(await screen.findByText(/บันทึกไม่สำเร็จ/)).toBeInTheDocument()
    expect(amount).toHaveValue(700)
  })

  it('warns when a wage is not saved, with the reason when the server is busy', async () => {
    vi.mocked(apiClient.post).mockRejectedValue(
      new AxiosError('busy', undefined, undefined, undefined, {
        status: 409,
        data: { message: 'มีการบันทึกอื่นกำลังทำอยู่' },
      } as AxiosResponse)
    )
    await renderPage(<PageLedgerWages />)
    await userEvent.type(screen.getByLabelText('จำนวนเงิน'), '300')
    await userEvent.click(screen.getByRole('button', { name: 'บันทึก' }))
    expect(await screen.findByText('มีการบันทึกอื่นกำลังทำอยู่')).toBeInTheDocument()
  })

  it('previews a new ratio and saves it on request', async () => {
    vi.mocked(apiClient.put).mockResolvedValue({})
    await renderPage(<PageLedgerShare />)
    expect(screen.getByText('60 : 40')).toBeInTheDocument()
    const save = screen.getByRole('button', { name: 'บันทึกสัดส่วน' })
    expect(save).toBeDisabled()

    fireEvent.change(screen.getByRole('slider'), { target: { value: '70' } })
    expect(screen.getByText('70 : 30')).toBeInTheDocument()
    expect(apiClient.put).not.toHaveBeenCalled()
    mockLedger(ledger({ ratio: 70 }))
    await userEvent.click(save)
    expect(apiClient.put).toHaveBeenCalledWith('/paojiao-ledger/ratio', { ratio: 70 })
    await waitFor(() => expect(save).toBeDisabled())
    expect(screen.getByText('70 : 30')).toBeInTheDocument()
  })
})
