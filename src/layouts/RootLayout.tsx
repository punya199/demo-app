import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { AnimatePresence, motion } from 'motion/react'
import { Button } from 'antd'
import { Suspense } from 'react'
import { matchPath, Outlet, useLocation } from 'react-router-dom'
import { appConfig } from '../config/app-config'
import { FlickeringGrid } from '../components/magicui/flickering-grid'
import { ThemeToggle } from '../components/ThemeToggle'
import { appPath, VOTE_ROUTE_TEMPLATE } from '../config/app-paths'
import { useGetMe, UserRole } from '../service'
import { checkRole } from '../utils/helper'
import { useThemeStore } from '../utils/theme-store'
import { useVersionCheck } from '../utils/use-version-check'
import { GoogleLinkBanner } from './GoogleLinkBanner'
import { LoadingSpin } from './LoadingSpin'
import Navbar from './Navbar'
import { ScreenSizeIndicator } from './ScreenSizeIndicator'

// Dev-only debug overlays (query devtools, screen-size tag) - Super Admin + dev builds only.
// Routed here (not App.tsx) so it can be hidden on paojiao-ledger routes, which need their own
// unobstructed bottom nav bar on mobile.
const DevTools = () => {
  const { data: user } = useGetMe()
  if (!checkRole(UserRole.SUPER_ADMIN, user?.user?.role)) return null

  return (
    <>
      <ScreenSizeIndicator />
      <ReactQueryDevtools />
    </>
  )
}

const RootLayout = () => {
  const location = useLocation()
  const isHome = location.pathname === appPath.home()
  const isLogin = location.pathname === appPath.login()
  // The ledger has its own full-page sidebar shell (own branding, own nav, no theme toggle) -
  // the site's Navbar/ThemeToggle/DevTools would just duplicate or overlap it.
  const isPaojiaoLedger = location.pathname.startsWith('/paojiao-ledger')
  // Public, unauthenticated voting page: Navbar/DevTools call useGetMe(), whose 401 triggers a
  // force-redirect to /login on refresh failure - a visitor with a stale session must never be
  // bounced off a link they were never asked to log in for.
  const isPublicVote = !!matchPath(VOTE_ROUTE_TEMPLATE, location.pathname)
  // The game has its own fixed colors and a bottom tool bar the floating theme button would cover.
  const isGame = location.pathname === appPath.gemDiggers()
  const hideAuthenticatedChrome = isPaojiaoLedger || isPublicVote
  const mode = useThemeStore((state) => state.mode)
  const hasUpdate = useVersionCheck()

  return (
    <div className="relative isolate flex h-dvh flex-col bg-slate-50 dark:bg-slate-950">
      <FlickeringGrid
        className="fixed inset-0 -z-10"
        squareSize={4}
        gridGap={6}
        flickerChance={0.15}
        maxOpacity={mode === 'dark' ? 0.25 : 0.12}
        color={mode === 'dark' ? 'rgb(96, 165, 250)' : 'rgb(37, 99, 235)'}
      />

      {!isHome && !hideAuthenticatedChrome && <Navbar />}
      {!hideAuthenticatedChrome && !isLogin && <GoogleLinkBanner />}
      <div className="flex-1 overflow-y-auto">
        <Suspense fallback={<LoadingSpin />}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </Suspense>
      </div>
      {hasUpdate && (
        <div className="fixed inset-x-4 top-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-lg bg-white p-3 shadow-lg dark:bg-slate-800">
          <span className="text-sm text-slate-800 dark:text-slate-100">
            มีเวอร์ชันใหม่แล้ว 🎉 รีโหลดเพื่ออัปเดต
          </span>
          <Button type="primary" size="small" onClick={() => window.location.reload()}>
            รีโหลด
          </Button>
        </div>
      )}
      {!isPaojiaoLedger && !isGame && <ThemeToggle />}
      {appConfig().VITE_IS_DEVELOPMENT && !hideAuthenticatedChrome && <DevTools />}
    </div>
  )
}

export default RootLayout
