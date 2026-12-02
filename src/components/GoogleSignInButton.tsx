import { GoogleLogin } from '@react-oauth/google'
import { appConfig } from '../config/app-config'

interface IGoogleSignInButtonProps {
  onCredential: (idToken: string) => void
  onError?: () => void
}

// Renders nothing until VITE_GOOGLE_CLIENT_ID is configured, so the app still works without it.
export const GoogleSignInButton = ({ onCredential, onError }: IGoogleSignInButtonProps) => {
  if (!appConfig().VITE_GOOGLE_CLIENT_ID) return null
  return (
    <GoogleLogin
      onSuccess={(response) => response.credential && onCredential(response.credential)}
      onError={onError}
    />
  )
}
