import { cleanup, render, screen } from '@testing-library/react'
import { Form } from 'antd'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { HouseRentAttachments } from './HouseRentAttachments'

vi.mock('./house-rent-service', () => ({
  useGetPrevRentOptions: () => ({
    data: [{ value: 'd1', label: '01/2026', attachments: [] }],
  }),
}))

const PREV_MONTH_LABEL = 'ดูไฟล์จากเดือนก่อนหน้า'

const renderForm = (props: { viewMode?: boolean; prevRentDetailId?: string }) =>
  render(
    <Form
      disabled={props.viewMode}
      initialValues={{ id: 'h1', rents: [], prevRentDetailId: props.prevRentDetailId }}
    >
      <HouseRentAttachments viewMode={props.viewMode} />
    </Form>
  )

describe('HouseRentAttachments previous-month files', () => {
  // jsdom has no matchMedia, which antd's Grid.useBreakpoint calls.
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

  it('shows the section to editors even with no month chosen', () => {
    renderForm({ viewMode: false })
    expect(screen.getByText(PREV_MONTH_LABEL)).toBeTruthy()
  })

  it('shows the saved month to a read-only user, disabled', () => {
    renderForm({ viewMode: true, prevRentDetailId: 'd1' })
    expect(screen.getByText(PREV_MONTH_LABEL)).toBeTruthy()
    expect(document.querySelector('.ant-select-disabled')).not.toBeNull()
  })

  it('hides the section from a read-only user when no month is saved', () => {
    renderForm({ viewMode: true })
    expect(screen.queryByText(PREV_MONTH_LABEL)).toBeNull()
  })
})
