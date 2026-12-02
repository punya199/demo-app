import { PropsWithChildren } from 'react'
import { Navigate } from 'react-router-dom'
import { appPath } from '../config/app-paths'
import { useGetMeSuspense, UserRole } from '../service'
import { checkRole } from '../utils/helper'

// Route guard: children (and their data fetching) only mount for users at or above `role`.
// UX only - the API enforces the role itself. Suspends until /users/me has loaded.
export const RequireRole = ({ role, children }: PropsWithChildren<{ role: UserRole }>) => {
  const { data } = useGetMeSuspense()
  if (!checkRole(role, data?.user?.role)) return <Navigate to={appPath.home()} replace />
  return <>{children}</>
}
