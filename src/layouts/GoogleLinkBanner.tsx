import { Alert } from 'antd'
import { Link } from 'react-router-dom'
import { appPath } from '../config/app-paths'
import { useGetMe } from '../service'
import { useGoogleLinkStatus } from '../services/auth/google'

// Nags logged-in users who have not linked Google yet, until every account is linked.
export const GoogleLinkBanner = () => {
  const { data: me } = useGetMe()
  const { data: status } = useGoogleLinkStatus(!!me?.user?.id)
  if (!me?.user?.id || !status || status.linked) return null
  return (
    <Alert
      type="warning"
      banner
      message={
        <span>
          กรุณาผูกบัญชี Google ของคุณ <Link to={appPath.account()}>ไปที่หน้าบัญชี</Link>
        </span>
      }
    />
  )
}
