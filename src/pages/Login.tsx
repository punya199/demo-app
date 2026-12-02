import { message } from 'antd'
import { get } from 'lodash'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { GoogleSignInButton } from '../components/GoogleSignInButton'
import { LineSignInButton } from '../components/LineSignInButton'
import { TypingAnimation } from '../components/magicui/typing-animation'
import { appPath } from '../config/app-paths'
import { useGetMe } from '../service'
import { useAuthConfig } from '../services/auth/config'
import { useGoogleLogin } from '../services/auth/google'
import { useHandleLoggedIn } from '../services/auth/use-logged-in'
import { PasswordLoginForm } from './PasswordLoginForm'

const Login = () => {
  const { data: user } = useGetMe()
  const navigate = useNavigate()
  const handleLoggedIn = useHandleLoggedIn()
  const { data: authConfig, isError: isConfigError } = useAuthConfig()
  // Never flash the form: it shows only once the backend says passwords are on. If the config
  // call fails (e.g. an older backend without the endpoint) fall back to showing it.
  const showPasswordForm = isConfigError || authConfig?.passwordLoginEnabled === true
  // Same idea, opposite fallback: hidden while loading, shown if the config call fails (the
  // server answers 403 itself when Google is off).
  const showGoogleButton = isConfigError || authConfig?.googleLoginEnabled === true

  // The button also hides itself while VITE_LINE_CHANNEL_ID is empty.
  const showLineButton = isConfigError || authConfig?.lineLoginEnabled === true

  const { mutate: googleLogin } = useGoogleLogin()

  useEffect(() => {
    if (user?.user?.id) {
      navigate(appPath.home())
    }
  }, [navigate, user?.user?.id])

  return (
    <div className="login-container flex min-h-screen items-center justify-center bg-gradient-to-r from-cyan-500 to-blue-500 dark:from-slate-900 dark:to-slate-800">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-lg dark:bg-slate-900">
        <h2 className="mb-6 text-center text-3xl font-bold text-gray-800 dark:text-slate-100">
          <TypingAnimation className="text-3xl">Welcome Back!</TypingAnimation>
        </h2>
        {showPasswordForm && (
          <PasswordLoginForm endpoint="/auth/login" onLoggedIn={handleLoggedIn} />
        )}
        {showGoogleButton && (
          <div className="flex flex-col items-center gap-2">
            <GoogleSignInButton
              onCredential={(idToken) =>
                googleLogin(
                  { idToken },
                  {
                    onSuccess: handleLoggedIn,
                    onError: (error) =>
                      message.error(get(error, 'response.data.message', 'เกิดข้อผิดพลาด')),
                  }
                )
              }
            />
          </div>
        )}
        {showLineButton && (
          <div className="mt-3 flex flex-col items-center gap-2">
            <LineSignInButton />
          </div>
        )}
      </div>
    </div>
  )
}

export default Login
