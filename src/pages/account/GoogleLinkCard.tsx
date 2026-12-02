import { Button, Card, Input, message, Modal, Spin } from 'antd'
import { get } from 'lodash'
import { useState } from 'react'
import { GoogleSignInButton } from '../../components/GoogleSignInButton'
import { useAuthConfig } from '../../services/auth/config'
import { useGoogleLink, useGoogleLinkStatus, useGoogleUnlink } from '../../services/auth/google'

const errorMessage = (error: unknown) => get(error, 'response.data.message', 'เกิดข้อผิดพลาด')

export const GoogleLinkCard = () => {
  const { data: status } = useGoogleLinkStatus()
  const { data: authConfig } = useAuthConfig()
  // Without a password login, unlinking Google would lock the user out (the backend refuses it too).
  const canUnlink = authConfig?.passwordLoginEnabled !== false
  const { mutate: link, isPending: isLinking } = useGoogleLink()
  const { mutate: unlink, isPending: isUnlinking } = useGoogleUnlink()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [unlinkOpen, setUnlinkOpen] = useState(false)

  const onCredential = (idToken: string) => {
    if (!password) {
      setError('กรุณากรอกรหัสผ่านก่อนผูกบัญชี')
      return
    }
    setError('')
    link(
      { idToken, password },
      {
        onSuccess: () => {
          setPassword('')
          message.success('ผูกบัญชี Google สำเร็จ')
        },
        onError: (e) => setError(errorMessage(e)),
      }
    )
  }

  const onUnlink = () =>
    unlink(
      { password },
      {
        onSuccess: () => {
          setPassword('')
          setUnlinkOpen(false)
          message.success('ยกเลิกการผูกบัญชี Google แล้ว')
        },
        onError: (e) => setError(errorMessage(e)),
      }
    )

  if (!status) return <Spin />
  // Linking is blocked by the backend while Google is off; an existing link can still be removed.
  if (!status.linked && authConfig?.googleLoginEnabled === false) return null

  return (
    <Card title="บัญชี Google" size="small" className="dark:border-slate-700 dark:bg-slate-900">
      {status.linked ? (
        <div className="flex flex-col gap-3">
          <span>เชื่อมกับ {status.email}</span>
          {canUnlink && (
            <Button danger onClick={() => setUnlinkOpen(true)}>
              ยกเลิกการผูก
            </Button>
          )}
          <Modal
            title="ยืนยันรหัสผ่านเพื่อยกเลิกการผูก"
            open={unlinkOpen}
            onOk={onUnlink}
            onCancel={() => setUnlinkOpen(false)}
            confirmLoading={isUnlinking}
          >
            <Input.Password
              placeholder="รหัสผ่านปัจจุบัน"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error && <div className="mt-2 text-red-500">{error}</div>}
          </Modal>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <span>กรอกรหัสผ่านปัจจุบัน แล้วกดปุ่ม Google เพื่อผูกบัญชี</span>
          <Input.Password
            placeholder="รหัสผ่านปัจจุบัน"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLinking}
          />
          <GoogleSignInButton onCredential={onCredential} />
          {error && <div className="text-red-500">{error}</div>}
        </div>
      )}
    </Card>
  )
}
