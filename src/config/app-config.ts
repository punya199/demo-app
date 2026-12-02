import { get } from 'lodash'

const _env_ = get(window, '_env_', {}) as Record<string, string>
const getEnv = (key: string): string => _env_[key] || import.meta.env[key]?.toString()

export const appConfig = () => {
  return {
    VITE_API_DOMAIN: getEnv('VITE_API_DOMAIN'),
    VITE_IS_DEVELOPMENT: getEnv('VITE_IS_DEVELOPMENT') === 'true',
    VITE_GOOGLE_CLIENT_ID: getEnv('VITE_GOOGLE_CLIENT_ID') ?? '',
    // LINE Login channel id (public). Empty hides the LINE button. The secret stays on the backend.
    VITE_LINE_CHANNEL_ID: getEnv('VITE_LINE_CHANNEL_ID') ?? '',
    // LIFF app id (public), from the same LINE Login channel. Empty turns /liff into a plain login.
    VITE_LIFF_ID: getEnv('VITE_LIFF_ID') ?? '',
  }
}
