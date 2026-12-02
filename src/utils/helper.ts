import { roleLevels, UserRole } from '../service'

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
export const checkRole = (requireRole: UserRole, userRole?: UserRole) => {
  if (!userRole) {
    return false
  }
  const userRoleIndex = roleLevels.indexOf(userRole)
  const requireRoleIndex = roleLevels.indexOf(requireRole)

  return userRoleIndex >= requireRoleIndex
}

// Name shown to people: the user's chosen nickname, else the username. Login, permissions and
// the ledger username gate keep using `username`.
export const getDisplayName = (user: { username: string; nickname?: string | null }) =>
  user.nickname?.trim() || user.username
