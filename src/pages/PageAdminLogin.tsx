import { TypingAnimation } from '../components/magicui/typing-animation'
import { useHandleLoggedIn } from '../services/auth/use-logged-in'
import { PasswordLoginForm } from './PasswordLoginForm'

// Break-glass for SUPER_ADMIN while password login is switched off. Reachable only by typing the
// URL; nothing links here.
const PageAdminLogin = () => {
  const handleLoggedIn = useHandleLoggedIn()
  return (
    <div className="login-container flex min-h-screen items-center justify-center bg-gradient-to-r from-cyan-500 to-blue-500 dark:from-slate-900 dark:to-slate-800">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-lg dark:bg-slate-900">
        <h2 className="mb-6 text-center text-3xl font-bold text-gray-800 dark:text-slate-100">
          <TypingAnimation className="text-3xl">Admin Login</TypingAnimation>
        </h2>
        <PasswordLoginForm endpoint="/auth/login/admin" onLoggedIn={handleLoggedIn} />
      </div>
    </div>
  )
}

export default PageAdminLogin
