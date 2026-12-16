import { lazy } from 'react'
import { createBrowserRouter } from 'react-router'
import { appPath } from './config/app-paths'

import { Authorize } from './components/Authorize'
import { UserRole } from './service'
import { EnumPermissionFeatureName } from './services/permission/permission.params'

const Pnotfound = lazy(() => import('./layouts/Pnotfound'))
const PaojiaoLedgerGuard = lazy(() =>
  import('./pages/project/paojiao-ledger/PaojiaoLedgerGuard').then((module) => ({
    default: module.PaojiaoLedgerGuard,
  }))
)
const PaojiaoLedgerShell = lazy(() =>
  import('./pages/project/paojiao-ledger/PaojiaoLedgerShell').then((module) => ({
    default: module.PaojiaoLedgerShell,
  }))
)
const RequireRole = lazy(() =>
  import('./components/RequireRole').then((module) => ({ default: module.RequireRole }))
)
const RootLayout = lazy(() => import('./layouts/RootLayout'))
const Home = lazy(() => import('./pages/Home'))
const Login = lazy(() => import('./pages/Login'))
const PageManageUserDetail = lazy(() => import('./pages/manage-user/PageManageUserDetail'))
const PageAppConfigs = lazy(() => import('./pages/app-config/PageAppConfigs'))
const PageManageUser = lazy(() => import('./pages/PageManageUser'))
const PageAdminLogin = lazy(() => import('./pages/PageAdminLogin'))
const PageResetPassword = lazy(() => import('./pages/PageResetPassword'))
const PageLineCallback = lazy(() => import('./pages/line/PageLineCallback'))
const PageLiff = lazy(() => import('./pages/line/PageLiff'))
const PageAccount = lazy(() => import('./pages/account/PageAccount'))
const PageGames = lazy(() => import('./pages/PageGames'))
const CardGame = lazy(() => import('./pages/project/random-card/CardGame'))
const PageOmama = lazy(() => import('./pages/project/omama-game/PageOmama'))
const PageTowerDefense = lazy(() => import('./pages/project/tower-defense/PageTowerDefense'))
const PageTdGacha = lazy(() => import('./pages/project/tower-defense/PageTdGacha'))
const PageTdStages = lazy(() => import('./pages/project/tower-defense/PageTdStages'))
const PageTdGoals = lazy(() => import('./pages/project/tower-defense/PageTdGoals'))
const PageTdCores = lazy(() => import('./pages/project/tower-defense/PageTdCores'))
const PageTdRelics = lazy(() => import('./pages/project/tower-defense/PageTdRelics'))
const PageTdGuide = lazy(() => import('./pages/project/tower-defense/PageTdGuide'))
const PageGemDiggers = lazy(() => import('./pages/project/gem-diggers/PageGemDiggers'))
const PageTamagotchi = lazy(() => import('./pages/project/tamagotchi/PageTamagotchi'))
const PageAllBill = lazy(() => import('./pages/project/checkbill/PageAllBill'))
const PageLedgerEntries = lazy(() => import('./pages/project/paojiao-ledger/PageLedgerEntries'))
const PageLedgerSummary = lazy(() => import('./pages/project/paojiao-ledger/PageLedgerSummary'))
const PageLedgerShare = lazy(() => import('./pages/project/paojiao-ledger/PageLedgerShare'))
const PageLedgerWages = lazy(() => import('./pages/project/paojiao-ledger/PageLedgerWages'))
const PageCreateBill = lazy(() => import('./pages/project/checkbill/PageCreateBill'))
const PageEditBill = lazy(() => import('./pages/project/checkbill/PageEditBill'))
const PageSaveBillToImage = lazy(() => import('./pages/project/checkbill/PageSaveBillToImage'))

const PageHouseRent = lazy(() =>
  import('./pages/house-rent/PageHouseRent').then((module) => ({ default: module.PageHouseRent }))
)
const PageHouseRentCreate = lazy(() =>
  import('./pages/house-rent/PageHouseRentCreate').then((module) => ({
    default: module.PageHouseRentCreate,
  }))
)
const PageHouseRentDetail = lazy(() =>
  import('./pages/house-rent/PageHouseRentDetail').then((module) => ({
    default: module.PageHouseRentDetail,
  }))
)
const PageHouseRentDetailClone = lazy(() =>
  import('./pages/house-rent/PageHouseRentDetailClone').then((module) => ({
    default: module.PageHouseRentDetailClone,
  }))
)
const PageHouseRentSummary = lazy(() =>
  import('./pages/house-rent/PageHouseRentSummary').then((module) => ({
    default: module.PageHouseRentSummary,
  }))
)
const PageHouseRentUserDetail = lazy(() =>
  import('./pages/house-rent/PageHouseRentUserDetail').then((module) => ({
    default: module.PageHouseRentUserDetail,
  }))
)
const PageHouseRentOverview = lazy(() =>
  import('./pages/house-rent/PageHouseRentOverview').then((module) => ({
    default: module.PageHouseRentOverview,
  }))
)
const PageVoting = lazy(() =>
  import('./pages/voting/PageVoting').then((module) => ({ default: module.PageVoting }))
)
const PageVotingCreate = lazy(() =>
  import('./pages/voting/PageVotingCreate').then((module) => ({
    default: module.PageVotingCreate,
  }))
)
const PageVotePublic = lazy(() =>
  import('./pages/voting/PageVotePublic').then((module) => ({ default: module.PageVotePublic }))
)
const PageVotingEdit = lazy(() =>
  import('./pages/voting/PageVotingEdit').then((module) => ({ default: module.PageVotingEdit }))
)

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <Pnotfound />,
    children: [
      {
        path: appPath.home(),
        element: <Home />,
      },
      { path: appPath.games(), element: <PageGames /> },
      {
        path: appPath.randomCard(),
        element: <CardGame />,
      },
      { path: appPath.omamaGame(), element: <PageOmama /> },
      { path: appPath.gemDiggers(), element: <PageGemDiggers /> },
      { path: appPath.towerDefense(), element: <PageTowerDefense /> },
      { path: appPath.towerDefenseGacha(), element: <PageTdGacha /> },
      { path: appPath.towerDefenseStages(), element: <PageTdStages /> },
      { path: appPath.towerDefenseGoals(), element: <PageTdGoals /> },
      { path: appPath.towerDefenseCores(), element: <PageTdCores /> },
      { path: appPath.towerDefenseRelics(), element: <PageTdRelics /> },
      { path: appPath.towerDefenseGuide(), element: <PageTdGuide /> },
      { path: appPath.tamagotchi(), element: <PageTamagotchi /> },
      {
        path: appPath.checkBillPageCreate(),
        element: <PageCreateBill />,
      },
      {
        path: appPath.checkBillPageEdit(),
        element: <PageEditBill />,
      },
      {
        path: appPath.checkBillPage(),
        element: <PageAllBill />,
      },
      {
        path: appPath.login(),
        element: <Login />,
      },
      {
        path: appPath.lineCallback(),
        element: <PageLineCallback />,
      },
      {
        path: appPath.liff(),
        element: <PageLiff />,
      },
      {
        // A LIFF deep link keeps its extra path after the endpoint URL.
        path: `${appPath.liff()}/*`,
        element: <PageLiff />,
      },
      {
        path: appPath.account(),
        element: <PageAccount />,
      },
      {
        path: appPath.adminLogin(),
        element: <PageAdminLogin />,
      },
      {
        path: appPath.resetPassword(),
        element: <PageResetPassword />,
      },
      {
        path: appPath.checkBillPageSave(),
        element: <PageSaveBillToImage />,
      },
      {
        path: appPath.houseRentUserDetail(),
        element: <PageHouseRentUserDetail />,
      },
      {
        path: appPath.houseRentOverview(),
        element: <PageHouseRentOverview />,
      },
      {
        path: appPath.houseRentCreate(),
        element: (
          <Authorize featureName={EnumPermissionFeatureName.HOUSE_RENT} requiredCreate>
            <PageHouseRentCreate />
          </Authorize>
        ),
      },
      {
        path: appPath.houseRentSummary(),
        element: <PageHouseRentSummary />,
      },
      {
        path: appPath.houseRentDetailClone(),
        element: (
          <Authorize featureName={EnumPermissionFeatureName.HOUSE_RENT} requiredCreate>
            <PageHouseRentDetailClone />
          </Authorize>
        ),
      },
      {
        path: appPath.houseRentDetail(),
        element: (
          <Authorize featureName={EnumPermissionFeatureName.HOUSE_RENT} requiredUpdate>
            <PageHouseRentDetail />
          </Authorize>
        ),
      },
      {
        path: appPath.houseRent(),
        element: (
          <Authorize featureName={EnumPermissionFeatureName.HOUSE_RENT} requiredRead>
            <PageHouseRent />
          </Authorize>
        ),
      },
      {
        path: appPath.votingCreate(),
        element: (
          <Authorize featureName={EnumPermissionFeatureName.VOTING} requiredCreate>
            <PageVotingCreate />
          </Authorize>
        ),
      },
      {
        path: appPath.voting(),
        element: (
          <Authorize featureName={EnumPermissionFeatureName.VOTING} requiredRead>
            <PageVoting />
          </Authorize>
        ),
      },
      {
        path: appPath.votingEdit(),
        element: (
          <Authorize featureName={EnumPermissionFeatureName.VOTING} requiredUpdate>
            <PageVotingEdit />
          </Authorize>
        ),
      },
      {
        // Public - no <Authorize>. This must work for anyone with the link, logged in or not.
        path: appPath.voteBySlug(),
        element: <PageVotePublic />,
      },
      {
        path: appPath.manageUserDetail(),
        element: <PageManageUserDetail />,
      },
      {
        path: appPath.appConfigs(),
        element: (
          <RequireRole role={UserRole.SUPER_ADMIN}>
            <PageAppConfigs />
          </RequireRole>
        ),
      },
      {
        path: appPath.manageUser(),
        element: <PageManageUser />,
      },
      {
        path: appPath.paojiaoLedgerEntries(),
        element: (
          <PaojiaoLedgerGuard>
            <PaojiaoLedgerShell>
              <PageLedgerEntries />
            </PaojiaoLedgerShell>
          </PaojiaoLedgerGuard>
        ),
      },
      {
        path: appPath.paojiaoLedgerSummary(),
        element: (
          <PaojiaoLedgerGuard>
            <PaojiaoLedgerShell>
              <PageLedgerSummary />
            </PaojiaoLedgerShell>
          </PaojiaoLedgerGuard>
        ),
      },
      {
        path: appPath.paojiaoLedgerShare(),
        element: (
          <PaojiaoLedgerGuard>
            <PaojiaoLedgerShell>
              <PageLedgerShare />
            </PaojiaoLedgerShell>
          </PaojiaoLedgerGuard>
        ),
      },
      {
        path: appPath.paojiaoLedgerWages(),
        element: (
          <PaojiaoLedgerGuard>
            <PaojiaoLedgerShell>
              <PageLedgerWages />
            </PaojiaoLedgerShell>
          </PaojiaoLedgerGuard>
        ),
      },
    ],
  },
])
