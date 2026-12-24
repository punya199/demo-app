import {
  DeleteOutlined,
  EditOutlined,
  KeyOutlined,
  TeamOutlined,
  UserSwitchOutlined,
} from '@ant-design/icons'
import { Avatar, Button, Input, message, Modal, Table, Tag, Tooltip, Typography } from 'antd'
import { ColumnsType } from 'antd/es/table'
import { pascalCase } from 'change-case'
import dayjs from 'dayjs'
import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { appPath } from '../config/app-paths'
import { EditUserModal } from './manage-user/EditUserModal'
import { GoogleLinkTag } from './manage-user/GoogleLinkTag'
import { LineLinkTag } from './manage-user/LineLinkTag'
import { useCopyResetLink } from './manage-user/use-copy-reset-link'
import { EnumUserStatus, IUser, useGetMe, UserRole } from '../service'
import { useAuthConfig } from '../services/auth/config'
import { useDeleteUser, useGetUsers } from '../services/user/user.query'
import { checkRole, getDisplayName } from '../utils/helper'
import { useTableQueryParams } from '../utils/use-table-query-params'

const roleColor: Record<UserRole, string> = {
  [UserRole.SUPER_ADMIN]: '#a855f7',
  [UserRole.ADMIN]: '#2563eb',
  [UserRole.USER]: '#64748b',
}

const statusColor: Record<EnumUserStatus, string> = {
  [EnumUserStatus.ACTIVE]: 'green',
  [EnumUserStatus.INACTIVE]: 'default',
  [EnumUserStatus.BLOCKED]: 'error',
}

const PageManageUser = () => {
  const { data } = useGetUsers()
  const { data: me } = useGetMe()
  const { mutate: deleteUser } = useDeleteUser()
  const isSuperAdmin = checkRole(UserRole.SUPER_ADMIN, me?.user?.role)
  const { data: authConfig } = useAuthConfig()
  const passwordLoginOff = authConfig?.passwordLoginEnabled === false
  const { copyResetLink, pendingUserId } = useCopyResetLink()
  const { q: searchText, setQ: setSearchText, getPagination } = useTableQueryParams()
  const [editUserTarget, setEditUserTarget] = useState<IUser | null>(null)

  const filteredUsers = useMemo(() => {
    const keyword = searchText.trim().toLowerCase()
    if (!keyword) return data?.users
    return data?.users.filter((u) =>
      [u.username, u.nickname ?? ''].some((name) => name.toLowerCase().includes(keyword))
    )
  }, [data?.users, searchText])

  const handleDeleteClick = (record: IUser) => {
    Modal.confirm({
      title: `ต้องการลบผู้ใช้ "${getDisplayName(record)}" (${record.username}) ใช่หรือไม่?`,
      content: 'การลบนี้ไม่สามารถยกเลิกได้',
      okText: 'ลบ',
      cancelText: 'ยกเลิก',
      okType: 'danger',
      icon: null,
      onOk: () => {
        deleteUser(record.id, {
          onSuccess: () => {
            message.success('ลบผู้ใช้สำเร็จ')
          },
          onError: () => {
            message.error('ลบผู้ใช้ไม่สำเร็จ')
          },
        })
      },
    })
  }

  const columns: ColumnsType<IUser> = [
    {
      title: 'Username',
      dataIndex: 'username',
      key: 'username',
      ellipsis: false,
      minWidth: 160,
      render: (username: string, record) => {
        const displayName = getDisplayName(record)
        return (
          <div className="flex items-center gap-3">
            <Avatar style={{ backgroundColor: roleColor[record.role] }}>
              {displayName.slice(0, 2).toUpperCase()}
            </Avatar>
            <div className="flex flex-col">
              <span className="font-medium text-slate-900 dark:text-slate-100">{displayName}</span>
              {displayName !== username && (
                <span className="text-xs text-slate-500 dark:text-slate-400">{username}</span>
              )}
              <div className="mt-1 flex flex-col items-start gap-1">
                <Tag color={roleColor[record.role]} className="!m-0 !rounded-full">
                  {pascalCase(record.role)}
                </Tag>
                <Tag color={statusColor[record.status]} className="!m-0 !rounded-full">
                  {pascalCase(record.status)}
                </Tag>
              </div>
            </div>
          </div>
        )
      },
    },
    {
      title: 'Linked accounts',
      key: 'linkedAccounts',
      render: (_, record) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="w-12 text-xs text-slate-500 dark:text-slate-400">Google</span>
            <GoogleLinkTag linked={record.googleLinked} email={record.googleEmail} />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-12 text-xs text-slate-500 dark:text-slate-400">LINE</span>
            <LineLinkTag linked={record.lineLinked} email={record.lineEmail} />
          </div>
        </div>
      ),
    },
    {
      title: 'Latest sign in',
      dataIndex: 'latestSignInAt',
      key: 'latestSignInAt',
      width: 170,
      sorter: (a, b) =>
        dayjs(a.latestSignInAt ?? 0).valueOf() - dayjs(b.latestSignInAt ?? 0).valueOf(),
      render: (value?: string | null) => (value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '-'),
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      width: 140,
      ellipsis: true,
      render: (_, record) => (
        <div className="flex items-center gap-1">
          <Link
            to={appPath.manageUserDetail({ param: { userId: record.id } })}
            onMouseOver={() => {
              import('./manage-user/PageManageUserDetail')
            }}
          >
            <Tooltip title="Edit permissions">
              <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className="inline-block"
              >
                <Button type="text" shape="circle" icon={<EditOutlined />} />
              </motion.div>
            </Tooltip>
          </Link>

          {isSuperAdmin && record.role !== UserRole.SUPER_ADMIN && (
            <Tooltip title="Edit role & status">
              <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className="inline-block"
              >
                <Button
                  type="text"
                  shape="circle"
                  icon={<UserSwitchOutlined />}
                  onClick={() => setEditUserTarget(record)}
                />
              </motion.div>
            </Tooltip>
          )}

          {isSuperAdmin && record.id !== me?.user?.id && (
            <Tooltip
              title={
                passwordLoginOff
                  ? 'Password login is turned off'
                  : 'Copy reset password link (single use, 24h)'
              }
            >
              <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className="inline-block"
              >
                <Button
                  type="text"
                  shape="circle"
                  icon={<KeyOutlined />}
                  disabled={passwordLoginOff}
                  loading={pendingUserId === record.id}
                  onClick={() => void copyResetLink(record.id)}
                />
              </motion.div>
            </Tooltip>
          )}

          {isSuperAdmin && record.id !== me?.user?.id && (
            <Tooltip title="Delete user">
              <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className="inline-block"
              >
                <Button
                  type="text"
                  danger
                  shape="circle"
                  icon={<DeleteOutlined />}
                  onClick={() => handleDeleteClick(record)}
                />
              </motion.div>
            </Tooltip>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="w-full space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <TeamOutlined className="text-xl text-blue-600 dark:text-blue-400" />
          <Typography.Title level={4} className="!mb-0 !text-blue-600 dark:!text-blue-400">
            Manage User
          </Typography.Title>
        </div>
        <Input.Search
          placeholder="Search username or nickname"
          allowClear
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="w-full sm:w-64"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Table
          rowKey={(e) => e.id}
          dataSource={filteredUsers}
          columns={columns}
          pagination={getPagination(filteredUsers?.length ?? 0)}
          scroll={{ x: 'max-content' }}
        />
      </div>

      <EditUserModal
        open={!!editUserTarget}
        user={editUserTarget}
        onClose={() => setEditUserTarget(null)}
      />
    </div>
  )
}

export default PageManageUser
