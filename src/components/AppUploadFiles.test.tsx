import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AppUploadFiles } from './AppUploadFiles'

const pdf = { uid: '1', name: 'bill-nov.pdf', type: 'application/pdf', url: 'http://api/x/file' }

describe('AppUploadFiles PDF preview', () => {
  it('shows the file name on the tile and opens the PDF in an in-page frame', async () => {
    render(<AppUploadFiles value={[pdf]} disabled />)
    expect(screen.getAllByText('bill-nov.pdf')).toHaveLength(1)

    fireEvent.click(screen.getByTitle('Preview file'))

    const frame = await waitFor(() => {
      const found = document.querySelector('iframe')
      expect(found).not.toBeNull()
      return found as HTMLIFrameElement
    })
    expect(frame).toHaveAttribute('src', 'http://api/x/file')
    expect(screen.getByText('เปิดในแท็บใหม่').closest('a')).toHaveAttribute(
      'href',
      'http://api/x/file'
    )
  })
})
