import { describe, expect, it } from 'vitest'
import { mapAttachmentToUploadFile, sortOverviewByMonth } from './house-rent-helper'
import { IGetHouseRentOverviewData, IHouseRentAttachmentData } from './house-rent-service'

describe('sortOverviewByMonth', () => {
  // Order as returned by the API: grouped per house rent, not by date.
  const apiTitles = [
    '2025-05-27',
    '2025-12-16',
    '2025-11-23',
    '2026-01-15',
    '2025-06-28',
    '2026-11-18',
  ]
  const toRow = (title: string): IGetHouseRentOverviewData => ({
    group: 'g',
    title,
    electricity: { totalPrice: 1, unit: 1, pricePerUnit: 1, shareUnit: 1, sharePrice: 1 },
    members: {},
  })

  it('orders months oldest to newest and labels them MM/YYYY', () => {
    expect(sortOverviewByMonth(apiTitles.map(toRow)).map((d) => d.title)).toEqual([
      '05/2025',
      '06/2025',
      '11/2025',
      '12/2025',
      '01/2026',
      '11/2026',
    ])
  })

  it('keeps the other fields and does not mutate the input', () => {
    const input = apiTitles.map(toRow)
    const result = sortOverviewByMonth(input)
    expect(result[0]).toMatchObject({ group: 'g', electricity: input[0].electricity })
    expect(input.map((d) => d.title)).toEqual(apiTitles)
  })

  it('returns an empty list when there is no data', () => {
    expect(sortOverviewByMonth(undefined)).toEqual([])
  })
})

const baseAttachment: IHouseRentAttachmentData = {
  id: 'attachment-1',
  createdAt: '',
  updatedAt: '',
  fileName: 'file.png',
  filePath: 'uploads/file.png',
  mimeType: 'image/png',
  size: 100,
}

describe('mapAttachmentToUploadFile', () => {
  it('requests a thumbnail for image attachments', () => {
    const result = mapAttachmentToUploadFile(baseAttachment)
    expect(result.type).toBe('image/png')
    expect(result.thumbUrl).toContain('thumbnail=true')
  })

  it('omits the thumbnail url for PDF attachments', () => {
    const result = mapAttachmentToUploadFile({
      ...baseAttachment,
      fileName: 'file.pdf',
      mimeType: 'application/pdf',
    })
    expect(result.type).toBe('application/pdf')
    expect(result.thumbUrl).toBeUndefined()
  })
})
