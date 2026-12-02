import { useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import { appPath } from '../../config/app-paths'
import { localStorageHelper } from '../../utils/local-storage-helper'

// Shared success handling for every login route: remember the refresh token, reload the session
// data, then go to the page the user was sent away from (or home). `redirectTo` overrides that
// target; `null` stays on the current page (the LIFF page still has a link step to show).
export const useHandleLoggedIn = (redirectTo?: string | null) => {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()

  return (data: { refreshToken: string }) => {
    localStorageHelper.set({ refreshToken: data.refreshToken })
    queryClient.refetchQueries()
    queryClient.resetQueries()
    if (redirectTo === null) return
    const redirect = redirectTo ?? location.state?.redirect
    navigate(redirect ?? appPath.home())
  }
}
