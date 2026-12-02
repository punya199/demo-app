import { Button, Card, Input, message, Modal, Spin } from 'antd'
import { get } from 'lodash'
import { useState } from 'react'
import { appConfig } from '../../config/app-config'
import { useAuthConfig } from '../../services/auth/config'
import { useLineLinkStart, useLineLinkStatus, useLineUnlink } from '../../services/auth/line'
import { startLineAuth } from '../../services/auth/line-flow'

const errorMessage = (error: unknown) => get(error, 'response.data.message', 'เกิดข้อผิดพลาด')

export const LineLinkCard = () => {
  const { data: status } = useLineLinkStatus()
  const { data: authConfig } = useAuthConfig()
  // Without a password login, unlinking LINE would lock the user out (the backend refuses it too).
  const canUnlink = authConfig?.passwordLoginEnabled !== false
  const { mutate: start, isPending: isStarting } = useLineLinkStart()
  const { mutate: unlink, isPending: isUnlinking } = useLineUnlink()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [unlinkOpen, setUnlinkOpen] = useState(false)

  const onLink = () => {
    if (!password) {
      setError('กรุณากรอกรหัสผ่านก่อนผูกบัญชี')
      return
    }
    setError('')
    start(
      { password },
      {
        onSuccess: ({ state }) => {
          setPassword('')
          void startLineAuth('link', state)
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
          message.success('ยกเลิกการผูกบัญชี LINE แล้ว')
        },
        onError: (e) => setError(errorMessage(e)),
      }
    )

  // Not configured here, so there is nothing to link; an existing link can still be removed.
  if (!status) return <Spin />
  if (
    !status.linked &&
    (!appConfig().VITE_LINE_CHANNEL_ID || authConfig?.lineLoginEnabled === false)
  ) {
    return null
  }

  return (
    <Card title="บัญชี LINE" size="small" className="dark:border-slate-700 dark:bg-slate-900">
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
          <span>กรอกรหัสผ่านปัจจุบัน แล้วกดปุ่ม LINE เพื่อผูกบัญชี (ต้องมีอีเมลใน LINE)</span>
          <Input.Password
            placeholder="รหัสผ่านปัจจุบัน"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isStarting}
          />
          <Button
            className="!border-[#06C755] !bg-[#06C755] !text-white"
            loading={isStarting}
            onClick={onLink}
          >
            ผูกบัญชี LINE
          </Button>
          {error && <div className="text-red-500">{error}</div>}
        </div>
      )}
    </Card>
  )
}
