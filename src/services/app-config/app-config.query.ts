import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../utils/api-client'

export type TAppConfigValues = Record<string, unknown>

// Subset of JSON Schema that GET /app-configs/schema returns (generated from the backend Zod
// schema). `confirmWhen` / `confirmMessage` are custom keys: ask before saving that value.
export interface IAppConfigField {
  type?: string
  title?: string
  description?: string
  default?: unknown
  enum?: unknown[]
  minimum?: number
  maximum?: number
  confirmWhen?: unknown
  confirmMessage?: string
}

export interface IAppConfigSchema {
  properties: Record<string, IAppConfigField>
}

export const useGetAppConfigSchema = () =>
  useQuery({
    queryKey: ['app-configs', 'schema'],
    queryFn: async () => (await apiClient.get<IAppConfigSchema>('/app-configs/schema')).data,
    staleTime: Infinity,
  })

export const useGetAppConfig = () =>
  useQuery({
    queryKey: ['app-configs'],
    queryFn: async () => (await apiClient.get<TAppConfigValues>('/app-configs')).data,
  })

export const useUpdateAppConfig = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (patch: TAppConfigValues) =>
      (await apiClient.patch<TAppConfigValues>('/app-configs', patch)).data,
    onSuccess: (data) => {
      queryClient.setQueryData(['app-configs'], data)
      // The login screen reads /auth/config; drop its cache so it is not stale.
      void queryClient.invalidateQueries({ queryKey: ['auth', 'config'] })
    },
  })
}
