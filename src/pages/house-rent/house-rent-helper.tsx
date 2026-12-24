import { UploadFile } from 'antd'
import dayjs from 'dayjs'
import { chain, omit, round, sumBy } from 'lodash'
import { appConfig } from '../../config/app-config'
import { formatCurrency } from '../../utils/format-currency'
import {
  IElectricitySummaryData,
  IHouseRentDetailData,
  IHouseRentFormValues,
  IHouseRentMemberData,
  ISaveHouseRentParams,
} from './house-rent-interface'
import {
  IGetHouseRentOverviewData,
  IHouseRentAttachmentData,
  IHouseRentDataResponse,
} from './house-rent-service'

// The API returns months grouped per house rent, so sort by date, then label each as MM/YYYY.
export const sortOverviewByMonth = (data: IGetHouseRentOverviewData[] = []) =>
  chain(data)
    .orderBy((d) => dayjs(d.title).valueOf(), 'asc')
    .map((d) => ({ ...d, title: dayjs(d.title).format('MM/YYYY') }))
    .value()

export const mapAttachmentToUploadFile = (attachment: IHouseRentAttachmentData): UploadFile => {
  const isImage = attachment.mimeType.startsWith('image/')
  return {
    uid: attachment.id,
    name: attachment.fileName,
    type: attachment.mimeType,
    url: `${appConfig().VITE_API_DOMAIN}/attachments/${attachment.id}/file`,
    thumbUrl: isImage
      ? `${appConfig().VITE_API_DOMAIN}/attachments/${attachment.id}/file?thumbnail=true`
      : undefined,
  }
}

export const calculateElectricitySummary = (
  rents: IHouseRentDetailData[],
  members: IHouseRentMemberData[]
): IElectricitySummaryData => {
  const totalUnit = sumBy(rents, 'electricity.unit')
  const totalPrice = sumBy(rents, 'electricity.totalPrice')
  const pricePerUnit = round(totalPrice / totalUnit, 2)
  const totalMemberUnit = sumBy(members, 'electricityUnit.diff')
  const shareUnit = totalUnit - totalMemberUnit
  return {
    totalUnit,
    totalPrice,
    pricePerUnit,
    shareUnit,
  }
}

const uploadIds = (files?: UploadFile[]) =>
  chain(files)
    .map((file) => file.uid)
    .compact()
    .value()

// Whole numbers only: the house rent UI shows no decimals.
export const INT_FORMAT = { maximumFractionDigits: 0 }

export const buildSaveParams = (data: IHouseRentFormValues): ISaveHouseRentParams => ({
  ...omit(data, 'attachments'),
  attachmentIds: uploadIds(data.attachments),
  rents: data.rents.map((rent) => ({
    ...omit(rent, ['files', 'attachments']),
    attachmentIds: uploadIds(rent.files),
  })),
})

// Grand total of a house rent: rent + electricity per month, plus internet per month.
export const getHouseRentTotal = (record: IHouseRentDataResponse) => {
  const data = record.rents
  const totalHouseRent = sumBy(data, 'houseRentPrice') || 0
  const totalElectricity = sumBy(data, 'electricity.totalPrice')
  const totalInternet = (record.internet?.pricePerMonth || 0) * data.length
  return formatCurrency(totalHouseRent + totalElectricity + totalInternet, { decimal: 0 })
}
