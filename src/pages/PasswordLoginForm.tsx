import { useMutation } from '@tanstack/react-query'
import { Button, Form, Input } from 'antd'
import { get } from 'lodash'
import { TypingAnimation } from '../components/magicui/typing-animation'
import { apiClient } from '../utils/api-client'
import { sleep } from '../utils/helper'

type Data = { refreshToken: string }
type Values = { username: string; password: string }

// Username/password form shared by the normal login (`/auth/login`) and the super admin
// break-glass page (`/auth/login/admin`).
export const PasswordLoginForm = ({
  endpoint,
  onLoggedIn,
}: {
  endpoint: string
  onLoggedIn: (data: Data) => void
}) => {
  const [form] = Form.useForm()

  const { mutate: login, isPending } = useMutation({
    mutationFn: async (values: Values) => {
      const [{ data }] = await Promise.all([
        apiClient.post<Data>(endpoint, {
          username: values.username,
          password: values.password,
        }),
        sleep(350),
      ])
      return data
    },
    onSuccess: onLoggedIn,
    onError: (error) => {
      const errorMessage = get(error, 'response.data.message', 'เกิดข้อผิดพลาด')
      form.setFields([{ name: 'username' }, { name: 'password', errors: [errorMessage] }])
    },
  })

  return (
    <Form form={form} name="login" onFinish={(values: Values) => login(values)} layout="vertical">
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
  )
}
