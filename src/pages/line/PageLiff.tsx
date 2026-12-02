import { Alert, Button, Input, message, Spin } from 'antd'
import { get } from 'lodash'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { appConfig } from '../../config/app-config'
import { appPath } from '../../config/app-paths'
import { useGetMe } from '../../service'
import { useAuthConfig } from '../../services/auth/config'
import { useLineLiffLink, useLineLiffLogin } from '../../services/auth/line'
import { useHandleLoggedIn } from '../../services/auth/use-logged-in'
import { PasswordLoginForm } from '../PasswordLoginForm'
import { liffTarget } from './liff-target'

const errorMessage = (error: unknown) => get(error, 'response.data.message', 'เกิดข้อผิดพลาด')

type Phase =
  | { name: 'loading' }
  // LINE account not linked yet: sign in with the password, then link it.
  | { name: 'unlinked' }
  | { name: 'link' }
  | { name: 'error'; text: string }

// The LIFF endpoint: the app opened inside the LINE app. Outside LINE (or with no LIFF id) it is
// just the normal login. The SDK is imported here only, so nobody else downloads it.
const PageLiff = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const target = liffTarget(location.pathname, location.search)
  const handleLoggedIn = useHandleLoggedIn(target)
  // Stay on this page after the password sign-in: the link step comes next.
  const handleSessionOnly = useHandleLoggedIn(null)
  const { data: authConfig, isError: isConfigError, isLoading: isConfigLoading } = useAuthConfig()
  const { data: me, isFetched: isMeFetched } = useGetMe()
  const { mutate: liffLogin } = useLineLiffLogin()
  const { mutate: liffLink, isPending: isLinking } = useLineLiffLink()
  const [phase, setPhase] = useState<Phase>({ name: 'loading' })
  const [password, setPassword] = useState('')
  const [linkError, setLinkError] = useState('')
  const idToken = useRef('')
  const started = useRef(false)

  const toLogin = () => navigate(appPath.login(), { replace: true })
  const liffId = appConfig().VITE_LIFF_ID
  const lineOff = !liffId || (!isConfigError && authConfig?.lineLoginEnabled === false)

  useEffect(() => {
    if (started.current || isConfigLoading || !isMeFetched) return
    started.current = true
    if (me?.user?.id) {
      navigate(target, { replace: true })
      return
    }
    if (lineOff) {
      toLogin()
      return
    }
    void (async () => {
      try {
        const { default: liff } = await import('@line/liff')
        await liff.init({ liffId })
        if (!liff.isInClient()) return toLogin()
        if (!liff.isLoggedIn()) return liff.login()
        idToken.current = liff.getIDToken() ?? ''
        if (!idToken.current) throw new Error('no id token')
        liffLogin(
          { idToken: idToken.current },
          {
            onSuccess: handleLoggedIn,
            // 403 = no linked account yet (or auto-create is off); anything else is a real error.
            onError: (e) =>
              get(e, 'response.status') === 403
                ? setPhase({ name: 'unlinked' })
                : setPhase({ name: 'error', text: errorMessage(e) }),
          }
        )
      } catch {
        setPhase({ name: 'error', text: 'เปิด LINE ไม่สำเร็จ กรุณาลองใหม่' })
      }
    })()
    // Runs once: the LIFF login uses a single-use SDK session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConfigLoading, isMeFetched])

  const onLink = () => {
    if (!password) {
      setLinkError('กรุณากรอกรหัสผ่านก่อนผูกบัญชี')
      return
    }
    setLinkError('')
    liffLink(
      { idToken: idToken.current, password },
      {
        onSuccess: () => {
          message.success('ผูกบัญชี LINE สำเร็จ')
          navigate(target, { replace: true })
        },
        onError: (e) => setLinkError(errorMessage(e)),
      }
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-r from-cyan-500 to-blue-500 p-4 dark:from-slate-900 dark:to-slate-800">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-lg dark:bg-slate-900">
        {phase.name === 'loading' && (
          <div className="flex justify-center">
            <Spin size="large" />
          </div>
        )}
        {phase.name === 'unlinked' && (
          <div className="flex flex-col gap-3">
            <Alert
              type="info"
              message="ยังไม่ได้ผูกบัญชี LINE กรุณาเข้าสู่ระบบด้วยรหัสผ่านก่อน แล้วผูกบัญชี"
            />
            <PasswordLoginForm
              endpoint="/auth/login"
              onLoggedIn={(data) => {
                handleSessionOnly(data)
                setPhase({ name: 'link' })
              }}
            />
          </div>
        )}
        {phase.name === 'link' && (
          <div className="flex flex-col gap-3">
            <span>กรอกรหัสผ่านอีกครั้งเพื่อผูกบัญชี LINE นี้กับบัญชีของคุณ</span>
            <Input.Password
              placeholder="รหัสผ่านปัจจุบัน"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLinking}
            />
            <Button type="primary" loading={isLinking} onClick={onLink}>
              ผูกบัญชี LINE
            </Button>
            {linkError && <div className="text-red-500">{linkError}</div>}
            <Button type="link" onClick={() => navigate(target, { replace: true })}>
              ข้ามไปก่อน
            </Button>
          </div>
        )}
        {phase.name === 'error' && (
          <div className="flex flex-col gap-3">
            <Alert type="error" message={phase.text} />
            <Button onClick={toLogin}>ไปหน้าเข้าสู่ระบบ</Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default PageLiff
