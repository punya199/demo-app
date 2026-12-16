import { Alert, Button, Form, Input, message } from 'antd'
import { get } from 'lodash'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { appPath } from '../config/app-paths'
import { useResetPassword } from '../services/user/user.query'

interface IFormValues {
  newPassword: string
  confirmPassword: string
}

// Public page opened from a link a super admin copied. The token in the URL is the credential.
const PageResetPassword = () => {
  const [params] = useSearchParams()
  const token = params.get('token')
  const navigate = useNavigate()
  const { mutate: resetPassword, isPending, error } = useResetPassword()

  const onFinish = ({ newPassword }: IFormValues) => {
    if (!token) return
    resetPassword(
      { token, newPassword },
      {
        onSuccess: () => {
          message.success('ตั้งรหัสผ่านใหม่สำเร็จ กรุณาเข้าสู่ระบบ')
          navigate(appPath.login(), { replace: true })
        },
      }
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-r from-cyan-500 to-blue-500 px-2 dark:from-slate-900 dark:to-slate-800">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg md:p-8 dark:bg-slate-900">
        <h2 className="mb-6 text-center text-2xl font-bold text-gray-800 dark:text-slate-100">
          ตั้งรหัสผ่านใหม่
        </h2>
        {!token ? (
          <Alert type="error" showIcon message="ลิงก์ไม่ถูกต้อง" />
        ) : (
          <Form layout="vertical" onFinish={onFinish}>
            {error && (
              <Alert
                className="mb-4"
                type="error"
                showIcon
                message={get(error, 'response.data.message', 'เกิดข้อผิดพลาด')}
              />
            )}
            <Form.Item
              label="รหัสผ่านใหม่"
              name="newPassword"
              rules={[
                { required: true, message: 'กรุณากรอกรหัสผ่านใหม่' },
                { min: 6, message: 'อย่างน้อย 6 ตัวอักษร' },
                { max: 72, message: 'ไม่เกิน 72 ตัวอักษร' },
              ]}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Form.Item
              label="ยืนยันรหัสผ่านใหม่"
              name="confirmPassword"
              dependencies={['newPassword']}
              rules={[
                { required: true, message: 'กรุณายืนยันรหัสผ่าน' },
                ({ getFieldValue }) => ({
                  validator: (_, value: string) =>
                    !value || getFieldValue('newPassword') === value
                      ? Promise.resolve()
                      : Promise.reject(new Error('รหัสผ่านไม่ตรงกัน')),
                }),
              ]}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={isPending}>
              บันทึกรหัสผ่านใหม่
            </Button>
          </Form>
        )}
        <div className="mt-4 text-center">
          <Link to={appPath.login()}>กลับไปหน้าเข้าสู่ระบบ</Link>
        </div>
      </div>
    </div>
  )
}

export default PageResetPassword
