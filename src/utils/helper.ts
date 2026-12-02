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

// Deterministic hash of a string (same name -> same colour). Walks code points, so Thai and emoji
// hash the same in every browser; BMP text (ASCII, Thai) gives the same value as charCodeAt.
export const stringToHash = (str: string) => {
  let hash = 0
  for (const char of str) {
    hash = (char.codePointAt(0) as number) + ((hash << 5) - hash)
  }
  return hash
}

const GOLDEN_ANGLE = 137.508

export const hashToHsl = (hash: number) => {
  // Names that differ in one character hash 1 apart, so a plain `hash % 360` gives near-identical
  // hues. Multiplying by the golden angle pushes neighbouring hashes far apart on the colour wheel.
  const hue = Math.round((Math.abs(hash) * GOLDEN_ANGLE) % 360) % 360
  const saturation = 100
  const lightness = 50
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`
}

export const randomColor = (username: string) => hashToHsl(stringToHash(username))
