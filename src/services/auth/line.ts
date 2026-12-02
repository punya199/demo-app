import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../utils/api-client'

export interface ILineLinkStatus {
  linked: boolean
  email: string | null
}

export interface ILineCodeParams {
  code: string
  codeVerifier: string
  redirectUri: string
  nonce: string
}

export const LINE_LINK_QUERY_KEY = ['auth', 'line', 'link']

// `enabled` lets callers skip the request while nobody is logged in.
export const useLineLinkStatus = (enabled = true) =>
  useQuery({
    queryKey: LINE_LINK_QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<ILineLinkStatus>('/auth/line/link')
      return data
    },
    enabled,
  })

// Step 1 of linking: the password is checked here, because it cannot travel through LINE's
// redirect. The returned one-time state is what the callback must present.
export const useLineLinkStart = () =>
  useMutation({
    mutationFn: async (params: { password: string }) => {
      const { data } = await apiClient.post<{ state: string }>('/auth/line/link/start', params)
      return data
    },
  })

export const useLineLink = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: ILineCodeParams & { state: string }) => {
      const { data } = await apiClient.post<{ email: string }>('/auth/line/link', params)
      return data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: LINE_LINK_QUERY_KEY }),
  })
}

export const useLineUnlink = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: { password: string }) => {
      await apiClient.delete('/auth/line/link', { data: params })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: LINE_LINK_QUERY_KEY }),
  })
}

export const useLineLogin = () =>
  useMutation({
    mutationFn: async (params: ILineCodeParams) => {
      const { data } = await apiClient.post<{
        refreshToken: string
        user: { id: string; username: string; role: string }
      }>('/auth/line/login', params)
      return data
    },
  })

// LIFF: the page already holds an ID token from `liff.getIDToken()`, so there is no code exchange.
export const useLineLiffLogin = () =>
  useMutation({
    mutationFn: async (params: { idToken: string }) => {
      const { data } = await apiClient.post<{
        refreshToken: string
        user: { id: string; username: string; role: string }
      }>('/auth/line/liff/login', params)
      return data
    },
  })

export const useLineLiffLink = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: { idToken: string; password: string }) => {
      const { data } = await apiClient.post<{ email: string }>('/auth/line/liff/link', params)
      return data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: LINE_LINK_QUERY_KEY }),
  })
}
