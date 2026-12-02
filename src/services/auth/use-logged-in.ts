import { useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import { appPath } from '../../config/app-paths'
import { localStorageHelper } from '../../utils/local-storage-helper'

// Shared success handling for every login route: remember the refresh token, reload the session
// data, then go to the page the user was sent away from (or home).
export const useHandleLoggedIn = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()

  return (data: { refreshToken: string }) => {
    localStorageHelper.set({ refreshToken: data.refreshToken })
    queryClient.refetchQueries()
    queryClient.resetQueries()
    const redirect = location.state?.redirect
    navigate(redirect ?? appPath.home())
  }
}
