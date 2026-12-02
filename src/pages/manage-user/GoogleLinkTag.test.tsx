import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { GoogleLinkTag } from './GoogleLinkTag'

describe('GoogleLinkTag', () => {
  afterEach(cleanup)

  it('shows the linked Google email', () => {
    render(<GoogleLinkTag linked email="a@corp.example" />)
    expect(screen.getByText('a@corp.example')).toBeInTheDocument()
  })

  it('shows a plain "linked" label when the email is unknown', () => {
    render(<GoogleLinkTag linked email={null} />)
    expect(screen.getByText('ผูกแล้ว')).toBeInTheDocument()
  })

  it('shows "not linked" when no Google account is linked', () => {
    render(<GoogleLinkTag linked={false} email={null} />)
    expect(screen.getByText('ยังไม่ได้ผูก')).toBeInTheDocument()
  })

  it('treats a missing field (older API) as not linked', () => {
    render(<GoogleLinkTag />)
    expect(screen.getByText('ยังไม่ได้ผูก')).toBeInTheDocument()
  })
})
