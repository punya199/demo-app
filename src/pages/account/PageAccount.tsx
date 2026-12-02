import { Navigate } from 'react-router-dom'
import { appPath } from '../../config/app-paths'
import { useGetMeSuspense } from '../../service'
import { GoogleLinkCard } from './GoogleLinkCard'
import { LineLinkCard } from './LineLinkCard'
import { ProfileCard } from './ProfileCard'

// Any logged-in user (no feature permission needed).
const PageAccount = () => {
  const { data } = useGetMeSuspense()
  if (!data?.user?.id) {
    return (
      <Navigate to={appPath.login()} state={{ message: 'กรุณาเข้าสู่ระบบก่อนเข้าถึงหน้านี้' }} />
    )
  }
  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">บัญชีของฉัน</h2>
      <ProfileCard />
      <GoogleLinkCard />
      <LineLinkCard />
    </div>
  )
}

export default PageAccount
