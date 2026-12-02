import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Form } from 'antd'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import type { IAppConfigSchema } from '../../services/app-config/app-config.query'
import { SchemaForm } from './SchemaForm'
import { findConfirmation, getChanges } from './schema-form-utils'

const schema: IAppConfigSchema = {
  properties: {
    FLAG: { type: 'boolean', title: 'Flag', description: 'A switch' },
    MODE: { type: 'string', title: 'Mode', enum: ['a', 'b'] },
    RISKY: { type: 'boolean', title: 'Risky', confirmWhen: true, confirmMessage: 'sure?' },
  },
}

const Harness = ({ onFinish }: { onFinish: (v: Record<string, unknown>) => void }) => {
  const [form] = Form.useForm()
  return (
    <>
      <SchemaForm
        schema={schema}
        form={form}
        initialValues={{ FLAG: false, MODE: 'a', RISKY: false }}
        onFinish={onFinish}
      />
      <button onClick={() => form.submit()}>save</button>
    </>
  )
}

describe('SchemaForm', () => {
  // jsdom has no matchMedia, which antd's responsive hooks call.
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

  it('renders the schema fields and submits the edited boolean', async () => {
    const onFinish = vi.fn()
    render(<Harness onFinish={onFinish} />)
    expect(screen.getByText('Flag')).toBeTruthy()
    expect(screen.getByText('A switch')).toBeTruthy()

    await userEvent.click(screen.getAllByRole('switch')[0])
    await userEvent.click(screen.getByText('save'))
    await waitFor(() =>
      expect(onFinish).toHaveBeenCalledWith({ FLAG: true, MODE: 'a', RISKY: false })
    )
  })

  it('getChanges returns only changed editable keys', () => {
    expect(
      getChanges(
        schema,
        { FLAG: false, MODE: 'a', RISKY: false },
        { FLAG: true, MODE: 'a', RISKY: false }
      )
    ).toEqual({ FLAG: true })
  })

  it('asks for confirmation only for the risky direction', () => {
    expect(findConfirmation(schema, { RISKY: true })?.confirmMessage).toBe('sure?')
    expect(findConfirmation(schema, { RISKY: false })).toBeUndefined()
  })
})
