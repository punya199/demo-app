import { message, Spin } from 'antd'
import { get } from 'lodash'
import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { appPath } from '../../config/app-paths'
import { useLineLink, useLineLogin } from '../../services/auth/line'
import { checkLineCallback, takePendingLineAuth } from '../../services/auth/line-flow'
import { useHandleLoggedIn } from '../../services/auth/use-logged-in'

const errorMessage = (error: unknown) => get(error, 'response.data.message', 'เกิดข้อผิดพลาด')

// LINE sends the browser back here with ?code&state. The code works once, so this runs once even
// under StrictMode's double effect.
const PageLineCallback = () => {
  const [search] = useSearchParams()
  const navigate = useNavigate()
  const handleLoggedIn = useHandleLoggedIn()
  const { mutate: login } = useLineLogin()
  const { mutate: link } = useLineLink()
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    const pending = takePendingLineAuth()
    const result = checkLineCallback(search, pending)
    const back = pending?.mode === 'link' ? appPath.account() : appPath.login()
    const fail = (text: string) => {
      message.error(text)
      navigate(back, { replace: true })
    }
    if (!result.ok) return fail(result.message)

    const { code, pending: attempt } = result
    const params = {
      code,
      codeVerifier: attempt.codeVerifier,
      redirectUri: attempt.redirectUri,
      nonce: attempt.nonce,
    }
    if (attempt.mode === 'link') {
      link(
        { ...params, state: attempt.state },
        {
          onSuccess: () => {
            message.success('ผูกบัญชี LINE สำเร็จ')
            navigate(appPath.account(), { replace: true })
          },
          onError: (e) => fail(errorMessage(e)),
        }
      )
    } else {
      login(params, { onSuccess: handleLoggedIn, onError: (e) => fail(errorMessage(e)) })
    }
  }, [search, navigate, login, link, handleLoggedIn])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Spin size="large" />
    </div>
  )
}

export default PageLineCallback
