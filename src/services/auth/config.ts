import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../utils/api-client'

export interface IAuthConfig {
  passwordLoginEnabled: boolean
  googleLoginEnabled: boolean
  lineLoginEnabled: boolean
}

// Public endpoint, so it is safe on the login screen. Cached for the session: a super admin can
// change the switch (see /app-configs), and the next page load picks it up.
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
