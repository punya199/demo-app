import { UploadFile } from 'antd'
import { Dayjs } from 'dayjs'
import type { IHouseRentAttachmentData } from './house-rent-service'

export interface IElectricitySummaryData {
  totalUnit: number
  totalPrice: number
  pricePerUnit: number
  shareUnit: number
}

export interface IHouseRentDetailData {
  id?: string
  month: Dayjs
  houseRentPrice: number // ค่าเช่าบ้าน
  waterPrice: number // ค่าน้ำ
  electricity: {
    totalPrice: number
    unit: number
  }
  attachments?: IHouseRentAttachmentData[] // from API
  files?: UploadFile[] // form state
  attachmentIds?: string[] // save payload
}

export interface IHouseRentMemberData {
  id?: string
  airConditionUnit: number
  electricityUnit: {
    prev: number
    current: number
    diff: number
  }
  payInternetMonthIds?: string[]
  payElectricityMonthIds?: string[]
  userId: string
}
export interface ISaveHouseRentParams {
  id?: string
  name: string
  rents: IHouseRentDetailData[]
  members: IHouseRentMemberData[]
  electricitySummary: IElectricitySummaryData
  baseHouseRent: number
  paymentFee: number
  internet: {
    pricePerMonth: number
  }
  airCondition: {
    pricePerUnit: number
    unit: number
  }
  attachmentIds: string[]
  prevRentDetailId?: string | null // earlier month whose files the form shows
}
export interface IHouseRentFormValues extends Omit<ISaveHouseRentParams, 'attachmentIds'> {
  attachments: UploadFile[]
}

export interface IGetUserOptionsParams {
  search?: string
}

export interface IGetUserOptionsResponse {
  options: {
    label: string
    value: string
  }[]
}
