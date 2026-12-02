import { Button, Card, Input, message } from 'antd'
import { get } from 'lodash'
import { useEffect, useState } from 'react'
import { useGetMe } from '../../service'
import { useUpdateNickname } from '../../services/user/user.query'
import { getDisplayName } from '../../utils/helper'

const NICKNAME_MAX_LENGTH = 255

// The user sees their login username (fixed) and edits the nickname others see.
export const ProfileCard = () => {
  const { data: me } = useGetMe()
  const { mutate: updateNickname, isPending } = useUpdateNickname()
  const current = me?.user ? getDisplayName(me.user) : ''
  const [nickname, setNickname] = useState(current)
  const [error, setError] = useState('')

  useEffect(() => setNickname(current), [current])

  const onSave = () => {
    const value = nickname.trim()
    if (!value) {
      setError('กรุณากรอกชื่อเล่น')
      return
    }
    setError('')
    updateNickname(
      { nickname: value },
      {
        onSuccess: () => message.success('บันทึกชื่อเล่นแล้ว'),
        onError: (e) => setError(get(e, 'response.data.message', 'เกิดข้อผิดพลาด')),
      }
    )
  }

  if (!me?.user) return null

  return (
    <Card title="ข้อมูลของฉัน" size="small" className="dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-sm text-slate-500 dark:text-slate-400">Username (แก้ไขไม่ได้)</span>
          <Input value={me.user.username} disabled />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm text-slate-500 dark:text-slate-400">ชื่อเล่น (nickname)</span>
          <Input
            value={nickname}
            maxLength={NICKNAME_MAX_LENGTH}
            onChange={(e) => setNickname(e.target.value)}
            onPressEnter={onSave}
            disabled={isPending}
          />
        </label>
        {error && <div className="text-red-500">{error}</div>}
        <Button
          type="primary"
          onClick={onSave}
          loading={isPending}
          disabled={nickname.trim() === current}
        >
          บันทึก
        </Button>
      </div>
    </Card>
  )
}
