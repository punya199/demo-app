import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../utils/api-client'

export interface IAuthConfig {
  passwordLoginEnabled: boolean
}

// Public endpoint, so it is safe on the login screen. Cached for the session: the switch only
// changes with a backend restart.
export const useAuthConfig = () =>
  useQuery({
    queryKey: ['auth', 'config'],
    queryFn: async () => {
      const { data } = await apiClient.get<IAuthConfig>('/auth/config')
      return data
    },
    staleTime: Infinity,
    retry: false,
  })
