import { Button } from 'antd'
import { appConfig } from '../config/app-config'
import { startLineAuth } from '../services/auth/line-flow'

// Renders nothing until VITE_LINE_CHANNEL_ID is configured, so the app still works without it.
export const LineSignInButton = () => {
  if (!appConfig().VITE_LINE_CHANNEL_ID) return null
  return (
    <Button
      block
      className="!border-[#06C755] !bg-[#06C755] !text-white"
      onClick={() => void startLineAuth('login')}
    >
      เข้าสู่ระบบด้วย LINE
    </Button>
  )
}
