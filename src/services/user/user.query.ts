import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { IGetUserResponse, IGetUsersResponse } from '../../service'
import { apiClient } from '../../utils/api-client'
import { sleep } from '../../utils/helper'
import {
  IChangePasswordParams,
  IEditUserParams,
  IEditUserPermissionsParams,
  IGetUserPermissionsResponse,
} from './user.params'

export const useGetUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data } = await apiClient.get<IGetUsersResponse>(`/users`)
      return data
    },
  })
}

export const useGetUser = (userId: string) => {
  return useQuery({
    queryKey: ['users', userId],
    queryFn: async () => {
      const { data } = await apiClient.get<IGetUserResponse>(`/users/${userId}`)
      return data
    },
    enabled: !!userId,
  })
}

export const useGetUserPermissions = (userId: string) => {
  return useQuery({
    queryKey: ['users', userId, 'permissions'],
    queryFn: async () => {
      const { data } = await apiClient.get<IGetUserPermissionsResponse>(
        `/users/${userId}/permissions`
      )
      return data
    },
    enabled: !!userId,
  })
}

export const useChangePassword = () => {
  return useMutation({
    mutationFn: async (params: IChangePasswordParams) => {
      const [{ data }] = await Promise.all([
        apiClient.put(`/users/me/password`, params),
        sleep(300),
      ])
      return data
    },
  })
}

export const useDeleteUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (userId: string) => {
      const [{ data }] = await Promise.all([apiClient.delete(`/users/${userId}`), sleep(300)])
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

export const useEditUser = (userId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: IEditUserParams) => {
      const [{ data }] = await Promise.all([apiClient.put(`/users/${userId}`, params), sleep(300)])
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

export const useEditUserPermissions = (userId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: IEditUserPermissionsParams) => {
      const [data] = await Promise.all([
        apiClient.put(`/users/${userId}/permissions`, params),
        sleep(300),
      ])
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

export const useUpdateNickname = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: { nickname: string }) => {
      const { data } = await apiClient.put<{ nickname: string }>(`/users/me/nickname`, params)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

export interface ICreatePasswordResetLinkResponse {
  token: string
  expiresAt: string
}

// Super admin only. Each call replaces the user's previous unused link.
export const useCreatePasswordResetLink = () =>
  useMutation({
    mutationFn: async (userId: string) => {
      const { data } = await apiClient.post<ICreatePasswordResetLinkResponse>(
        `/users/${userId}/password-reset-link`
      )
      return data
    },
  })

// Public: the single-use token is the only credential.
export const useResetPassword = () =>
  useMutation({
    mutationFn: async (params: { token: string; newPassword: string }) => {
      const { data } = await apiClient.post<{ success: boolean }>('/users/reset-password', params)
      return data
    },
  })
