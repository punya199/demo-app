import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { LineLinkTag } from './LineLinkTag'

describe('LineLinkTag', () => {
  afterEach(cleanup)

  it('shows the linked LINE email', () => {
    render(<LineLinkTag linked email="a@corp.example" />)
    expect(screen.getByText('a@corp.example')).toBeInTheDocument()
  })

  it('shows a plain "linked" label when the email is unknown', () => {
    render(<LineLinkTag linked email={null} />)
    expect(screen.getByText('ผูกแล้ว')).toBeInTheDocument()
  })

  it('shows "not linked" when no LINE account is linked', () => {
    render(<LineLinkTag linked={false} email={null} />)
    expect(screen.getByText('ยังไม่ได้ผูก')).toBeInTheDocument()
  })

  it('treats a missing field (older API) as not linked', () => {
    render(<LineLinkTag />)
    expect(screen.getByText('ยังไม่ได้ผูก')).toBeInTheDocument()
  })
})
