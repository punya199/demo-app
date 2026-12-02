import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, Form, Input, message } from 'antd'
import { get } from 'lodash'
import { useCallback, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { TypingAnimation } from '../components/magicui/typing-animation'
import { appPath } from '../config/app-paths'
import { useGetMe } from '../service'
import { GoogleSignInButton } from '../components/GoogleSignInButton'
import { useGoogleLogin } from '../services/auth/google'
import { apiClient } from '../utils/api-client'
import { sleep } from '../utils/helper'
import { localStorageHelper } from '../utils/local-storage-helper'
type Data = {
  refreshToken: string
  user: { id: number; username: string; password: string }
}

const Login = () => {
  const { data: user } = useGetMe()
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const [form] = Form.useForm()

  const handleLoggedIn = (data: Pick<Data, 'refreshToken'>) => {
    localStorageHelper.set({
      refreshToken: data.refreshToken,
    })
    queryClient.refetchQueries()
    queryClient.resetQueries()
    const redirect = location.state?.redirect
    if (redirect) {
      navigate(redirect)
    } else {
      navigate(appPath.home())
    }
  }

  const { mutate: googleLogin } = useGoogleLogin()

  const { mutate: login, isPending } = useMutation({
    mutationFn: async (values: { username: string; password: string }) => {
      const [{ data }] = await Promise.all([
        apiClient.post<Data>(`/auth/login`, {
          username: values.username,
          password: values.password,
        }),
        sleep(350),
      ])
      return data
    },
    onSuccess: (data) => handleLoggedIn(data),
    onError: (error) => {
      const errorMessage = get(error, 'response.data.message', 'เกิดข้อผิดพลาด')
      form.setFields([
        {
          name: 'username',
        },
        {
          name: 'password',
          errors: [errorMessage],
        },
      ])
    },
  })

  useEffect(() => {
    if (user?.user?.id) {
      navigate(appPath.home())
    }
  }, [navigate, user?.user?.id])

  const onFinish = useCallback(
    async (values: { username: string; password: string }) => {
      login(values)
    },
    [login]
  )

  return (
    <div className="login-container flex min-h-screen items-center justify-center bg-gradient-to-r from-cyan-500 to-blue-500 dark:from-slate-900 dark:to-slate-800">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-lg dark:bg-slate-900">
        <h2 className="mb-6 text-center text-3xl font-bold text-gray-800 dark:text-slate-100">
          <TypingAnimation className="text-3xl">Welcome Back!</TypingAnimation>
        </h2>
        <Form form={form} name="login" onFinish={onFinish} layout="vertical">
          <Form.Item
            label={
              <span className="text-lg font-semibold text-gray-700 dark:text-slate-300">
                <TypingAnimation className="text-lg" delay={200}>
                  Username
                </TypingAnimation>
              </span>
            }
            name="username"
            rules={[{ required: true, message: 'Please input your username!' }]}
          >
            <Input className="focus:ring-opacity-50 rounded-md border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-200 dark:border-slate-600" />
          </Form.Item>

          <Form.Item
            label={
              <span className="text-lg font-semibold text-gray-700 dark:text-slate-300">
                <TypingAnimation className="text-lg" delay={400}>
                  Password
                </TypingAnimation>
              </span>
            }
            name="password"
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password className="focus:ring-opacity-50 rounded-md border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-200 dark:border-slate-600" />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={isPending}
              className="w-full rounded-md bg-blue-500 py-2 font-semibold text-white transition duration-300 hover:bg-blue-600"
            >
              <TypingAnimation className="text-base" delay={600}>
                Login
              </TypingAnimation>
            </Button>
          </Form.Item>
        </Form>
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
      </div>
    </div>
  )
}

export default Login
