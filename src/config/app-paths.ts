import { generatePath } from '../utils/generate-path'

// Exported so route-matching code (e.g. RootLayout deciding when to hide authenticated chrome)
// can check against the same pattern appPath.voteBySlug builds its URLs from, instead of
// duplicating the '/vote/' literal.
export const VOTE_ROUTE_TEMPLATE = '/vote/:slug'

export const appPath = {
  home: generatePath('/'),
  games: generatePath('/games'),
  randomCard: generatePath('/random-card'),
  omamaGame: generatePath('/omama'),
  gemDiggers: generatePath('/gem-diggers'),
  towerDefense: generatePath('/tower-defense'),
  towerDefenseGacha: generatePath('/tower-defense/gacha'),
  towerDefenseStages: generatePath('/tower-defense/stages'),
  towerDefenseGoals: generatePath('/tower-defense/goals'),
  towerDefenseCores: generatePath('/tower-defense/cores'),
  towerDefenseRelics: generatePath('/tower-defense/relics'),
  towerDefenseGuide: generatePath('/tower-defense/guide'),
  tamagotchi: generatePath('/monster'),
  checkBillPage: generatePath('/check-bill'),
  checkBillPageCreate: generatePath('/check-bill/create'),
  checkBillPageEdit: generatePath<{ param: { billId: number } }>('/check-bill/:billId/edit'),
  checkBillPageSave: generatePath<{ param: { billId: number } }>('/check-bill/:billId/view'),
  login: generatePath('/login'),
  account: generatePath('/account'),
  lineCallback: generatePath('/auth/line/callback'),
  // LIFF endpoint URL. `liff.line.me/<id>/house-rent` arrives as /liff/house-rent.
  liff: generatePath('/liff'),
  adminLogin: generatePath('/login/admin'),
  resetPassword: generatePath('/reset-password'),
  houseRent: generatePath('/house-rent'),
  houseRentCreate: generatePath('/house-rent/create'),
  houseRentOverview: generatePath('/house-rent/overview'),
  houseRentUserDetail: generatePath<{ param: { userId: string } }>('/house-rent/users/:userId'),
  houseRentDetail: generatePath<{ param: { houseRentId: string } }>('/house-rent/:houseRentId'),
  houseRentDetailClone: generatePath<{ param: { houseRentId: string } }>(
    '/house-rent/:houseRentId/clone'
  ),
  houseRentSummary: generatePath<{ param: { houseRentId: string } }>(
    '/house-rent/:houseRentId/summary'
  ),
  appConfigs: generatePath('/app-configs'),
  manageUser: generatePath('/manage-user'),
  manageUserDetail: generatePath<{ param: { userId: string } }>('/manage-user/:userId'),
  paojiaoLedgerEntries: generatePath('/paojiao-ledger/entries'),
  paojiaoLedgerSummary: generatePath('/paojiao-ledger/summary'),
  paojiaoLedgerShare: generatePath('/paojiao-ledger/share'),
  paojiaoLedgerWages: generatePath('/paojiao-ledger/wages'),
  voting: generatePath('/voting'),
  votingCreate: generatePath('/voting/create'),
  votingEdit: generatePath<{ param: { pollId: string } }>('/voting/:pollId/edit'),
  voteBySlug: generatePath<{ param: { slug: string } }>(VOTE_ROUTE_TEMPLATE),
}

// Pages a logged-out visitor is meant to see: a failed session refresh must not bounce them
// back to /login from here (the super admin break-glass page would be unreachable, and the LINE
// pages sign the visitor in themselves: a hard redirect would cancel that request).
export const isLoginPath = (pathname: string) =>
  pathname === appPath.login() ||
  pathname === appPath.adminLogin() ||
  pathname === appPath.resetPassword() ||
  pathname === appPath.lineCallback() ||
  pathname === appPath.liff() ||
  pathname.startsWith(`${appPath.liff()}/`)
