import { Tag } from 'antd'

interface ILineLinkTagProps {
  linked?: boolean
  email?: string | null
}

// Admin list cell: whether the user linked a LINE account, with the (display-only) email.
export const LineLinkTag = ({ linked, email }: ILineLinkTagProps) =>
  linked ? (
    <Tag color="green" className="!rounded-full">
      {email || 'ผูกแล้ว'}
    </Tag>
  ) : (
    <Tag className="!rounded-full">ยังไม่ได้ผูก</Tag>
  )
