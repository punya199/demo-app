import { Input, message, Modal } from 'antd'
import { get } from 'lodash'
import { appPath } from '../../config/app-paths'
import { useCreatePasswordResetLink } from '../../services/user/user.query'

// Generates a fresh single-use link (replacing any earlier one) and copies it. Some in-app
// browsers (e.g. LINE) block the clipboard, so fall back to a modal the admin can copy from.
export const useCopyResetLink = () => {
  const { mutateAsync, isPending, variables } = useCreatePasswordResetLink()

  const copyResetLink = async (userId: string) => {
    try {
      const { token } = await mutateAsync(userId)
      const url = `${window.location.origin}${appPath.resetPassword()}?token=${encodeURIComponent(token)}`
      try {
        await navigator.clipboard.writeText(url)
        message.success('คัดลอกลิงก์รีเซ็ตรหัสผ่านแล้ว (ใช้ได้ครั้งเดียว ภายใน 24 ชั่วโมง)')
      } catch {
        Modal.info({
          title: 'คัดลอกลิงก์รีเซ็ตรหัสผ่าน',
          content: (
            <Input.TextArea readOnly autoSize value={url} onFocus={(e) => e.target.select()} />
          ),
        })
      }
    } catch (error) {
      message.error(get(error, 'response.data.message', 'สร้างลิงก์ไม่สำเร็จ'))
    }
  }

  return { copyResetLink, pendingUserId: isPending ? variables : undefined }
}
