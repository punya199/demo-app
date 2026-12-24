import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { IUser } from '../../service'
import { apiClient } from '../../utils/api-client'
import {
  IGetUserOptionsParams,
  IGetUserOptionsResponse,
  IHouseRentDetailData,
  IHouseRentMemberData,
  ISaveHouseRentParams,
} from './house-rent-interface'

interface IBaseData {
  id: string
  createdAt: string
  updatedAt: string
  deletedAt?: string
  creatorId?: string
  updaterId?: string
  deleterId?: string
}
export interface IHouseRentAttachmentData extends IBaseData {
  attachableId?: string
  attachableType?: string
  fileName: string
  filePath: string
  mimeType: string
  size: number
}
export interface IHouseRentDataResponse extends IBaseData {
  name: string
  baseHouseRent: number
  paymentFee: number
  internet: {
    pricePerMonth: number
  }
  airCondition: {
    unit: number
    pricePerUnit: number
  }
  rents: IHouseRentDetailData[]
  members: IHouseRentMemberData[]
  attachments: IHouseRentAttachmentData[]
}

interface IGetHouseRentResponse {
  houseRent: IHouseRentDataResponse
}

interface IGetHouseRentListResponse {
  houseRents: IHouseRentDataResponse[]
  hasMore?: boolean
}

const HOUSE_RENT_PAGE_SIZE = 10

// Postgres `decimal` columns arrive as strings ("0.00"), which makes sums concatenate
// ("0.00" + 1913 = "0.001913"). Coerce them to numbers once, where the data enters the UI.
const normalizeHouseRent = <T extends Partial<IHouseRentDataResponse>>(houseRent: T): T => ({
  ...houseRent,
  ...(houseRent.baseHouseRent !== undefined && {
    baseHouseRent: Number(houseRent.baseHouseRent),
  }),
  ...(houseRent.paymentFee !== undefined && { paymentFee: Number(houseRent.paymentFee) }),
  ...(houseRent.rents && {
    rents: houseRent.rents.map((rent) => ({
      ...rent,
      houseRentPrice: Number(rent.houseRentPrice),
      waterPrice: Number(rent.waterPrice),
    })),
  }),
})

interface IGetHouseRentUserListResponse {
  users: IUser[]
}

export interface IGetHouseRentOverviewMemberData {
  username: string
  nickname?: string
  airConditionPrice: number
  waterPrice: number
  electricityRate: number
  individualElectricityPrice: number
  electricityUnit: { diff: number; prev: number; current: number }
  totalPrice: number
}

interface IGetHouseRentUserDetailData extends Omit<IGetHouseRentOverviewMemberData, 'username'> {
  group: string
  title: string
}

interface IGetHouseRentUserDetailResponse {
  data: IGetHouseRentUserDetailData[]
  user: IUser
}

export interface IGetHouseRentOverviewData {
  group: string
  title: string
  electricity: {
    totalPrice: number
    unit: number
    pricePerUnit: number
    shareUnit: number
    sharePrice: number
  }
  members: Record<string, IGetHouseRentOverviewMemberData>
}

export interface IGetHouseRentOverviewResponse {
  data: IGetHouseRentOverviewData[]
}

export const useGetHouseRent = (houseRentId?: string) => {
  return useQuery({
    queryKey: ['house-rents', houseRentId],
    queryFn: async () => {
      const { data } = await apiClient.get<IGetHouseRentResponse>(`/house-rents/${houseRentId}`)
      return { houseRent: normalizeHouseRent(data.houseRent) }
    },
    enabled: !!houseRentId,
  })
}

export const useGetPrevRentOptions = (houseRentId?: string) => {
  return useQuery({
    queryKey: ['house-rents', houseRentId, 'prev-rent-options'],
    queryFn: async () => {
      const { data } = await apiClient.get<{
        options: { value: string; label: string; attachments: IHouseRentAttachmentData[] }[]
      }>(`/house-rents/${houseRentId}/prev-rent-options`)
      return data.options
    },
    enabled: !!houseRentId,
  })
}

export const useCreateHouseRent = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: ISaveHouseRentParams) => {
      const { data } = await apiClient.post<IGetHouseRentResponse>(`/house-rents`, params)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['house-rents'] })
    },
  })
}

export const useUpdateHouseRent = (houseRentId?: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: ISaveHouseRentParams) => {
      if (!houseRentId) throw new Error('houseRentId is required')
      const { data } = await apiClient.put<IGetHouseRentResponse>(
        `/house-rents/${houseRentId}`,
        params
      )
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['house-rents'] })
    },
  })
}

export const useGetHouseRentList = () => {
  return useQuery({
    queryKey: ['house-rents'],
    queryFn: async () => {
      const { data } = await apiClient.get<IGetHouseRentListResponse>(`/house-rents`)
      return { ...data, houseRents: data.houseRents.map(normalizeHouseRent) }
    },
  })
}

// Paged variant for the mobile card list. Shares the ['house-rents'] prefix so
// useDeleteHouseRent's invalidation refreshes it too.
export const useGetHouseRentInfiniteList = () => {
  return useInfiniteQuery({
    queryKey: ['house-rents', 'infinite'],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const { data } = await apiClient.get<IGetHouseRentListResponse>(`/house-rents`, {
        params: { page: pageParam, limit: HOUSE_RENT_PAGE_SIZE },
      })
      return { ...data, houseRents: data.houseRents.map(normalizeHouseRent) }
    },
    getNextPageParam: (lastPage, allPages) => (lastPage.hasMore ? allPages.length + 1 : undefined),
  })
}

export const useGetHouseRentUserList = () => {
  return useQuery({
    queryKey: ['house-rents', 'user-list'],
    queryFn: async () => {
      const { data } = await apiClient.get<IGetHouseRentUserListResponse>(`/house-rents/users`)
      return data
    },
  })
}

export const useGetHouseRentUserDetail = (userId?: string) => {
  return useQuery({
    queryKey: ['house-rents', 'user-list', userId],
    queryFn: async () => {
      const { data } = await apiClient.get<IGetHouseRentUserDetailResponse>(
        `/house-rents/users/${userId}`
      )
      return data
    },
    enabled: !!userId,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true,
  })
}

export const useGetHouseRentOverview = () => {
  return useQuery({
    queryKey: ['house-rents', 'overview'],
    queryFn: async () => {
      const { data } = await apiClient.get<IGetHouseRentOverviewResponse>(`/house-rents/overview`)
      return data
    },
  })
}

export const useGetUserOptions = (params?: IGetUserOptionsParams) => {
  return useQuery({
    queryKey: ['user-options', params],
    queryFn: async () => {
      const { data } = await apiClient.get<IGetUserOptionsResponse>(`/users/options`, {
        params,
      })
      return data
    },
    gcTime: 0,
    staleTime: 0,
  })
}

export const useFetchUserOptions = () => {
  return useMutation({
    mutationFn: async (params?: IGetUserOptionsParams) => {
      const { data } = await apiClient.get<IGetUserOptionsResponse>(`/users/options`, {
        params,
      })
      return data
    },
  })
}

export const useDeleteHouseRent = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (houseRentId: string) => {
      await apiClient.delete(`/house-rents/${houseRentId}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['house-rents'] })
    },
  })
}
