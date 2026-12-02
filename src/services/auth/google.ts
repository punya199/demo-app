import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../utils/api-client'

export interface IGoogleLinkStatus {
  linked: boolean
  email: string | null
}

export const GOOGLE_LINK_QUERY_KEY = ['auth', 'google', 'link']

// `enabled` lets callers skip the request while nobody is logged in.
export const useGoogleLinkStatus = (enabled = true) =>
  useQuery({
    queryKey: GOOGLE_LINK_QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<IGoogleLinkStatus>('/auth/google/link')
      return data
    },
    enabled,
  })

export const useGoogleLink = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: { idToken: string; password: string }) => {
      const { data } = await apiClient.post<{ email: string | null }>('/auth/google/link', params)
      return data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GOOGLE_LINK_QUERY_KEY }),
  })
}

export const useGoogleUnlink = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: { password: string }) => {
      await apiClient.delete('/auth/google/link', { data: params })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GOOGLE_LINK_QUERY_KEY }),
  })
}

export const useGoogleLogin = () =>
  useMutation({
    mutationFn: async (params: { idToken: string }) => {
      const { data } = await apiClient.post<{
        refreshToken: string
        user: { id: string; username: string; role: string }
      }>('/auth/google/login', params)
      return data
    },
  })
