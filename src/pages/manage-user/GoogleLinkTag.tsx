import { Tag } from 'antd'

interface IGoogleLinkTagProps {
  linked?: boolean
  email?: string | null
}

// Admin list cell: whether the user linked a Google account, with the (display-only) email.
export const GoogleLinkTag = ({ linked, email }: IGoogleLinkTagProps) =>
  linked ? (
    <Tag color="green" className="!rounded-full">
      {email || 'ผูกแล้ว'}
    </Tag>
  ) : (
    <Tag className="!rounded-full">ยังไม่ได้ผูก</Tag>
  )
