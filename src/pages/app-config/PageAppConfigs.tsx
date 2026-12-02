import { Alert, Button, Card, Form, message, Modal, Spin, Typography } from 'antd'
import { Navigate } from 'react-router-dom'
import { appPath } from '../../config/app-paths'
import { useGetMe, UserRole } from '../../service'
import {
  useGetAppConfig,
  useGetAppConfigSchema,
  useUpdateAppConfig,
} from '../../services/app-config/app-config.query'
import { checkRole } from '../../utils/helper'
import { SchemaForm } from './SchemaForm'
import { findConfirmation, getChanges } from './schema-form-utils'

const PageAppConfigs = () => {
  const { data: me, isLoading: meLoading } = useGetMe()
  const isSuperAdmin = checkRole(UserRole.SUPER_ADMIN, me?.user?.role)
  const { data: schema, isError: schemaError } = useGetAppConfigSchema()
  const { data: values, isError: valuesError } = useGetAppConfig()
  const { mutate: update, isPending } = useUpdateAppConfig()
  const [form] = Form.useForm()

  // UX only: the API enforces SUPER_ADMIN itself.
  if (!meLoading && !isSuperAdmin) return <Navigate to={appPath.home()} replace />
  if (schemaError || valuesError) {
    return <Alert type="error" message="โหลดการตั้งค่าไม่สำเร็จ" className="m-6" />
  }
  if (!schema || !values) return <Spin className="m-6" />

  const save = (changes: Record<string, unknown>) =>
    update(changes, {
      onSuccess: () => message.success('บันทึกสำเร็จ'),
      // The API message is specific (e.g. why password login cannot be turned off).
      onError: (error) => {
        const apiMessage = (error as { response?: { data?: { message?: string | string[] } } })
          .response?.data?.message
        message.error([apiMessage ?? 'บันทึกไม่สำเร็จ'].flat().join(', '))
      },
    })

  const handleFinish = (formValues: Record<string, unknown>) => {
    const changes = getChanges(schema, values, formValues)
    if (Object.keys(changes).length === 0) return
    const confirmation = findConfirmation(schema, changes)
    if (!confirmation) return save(changes)
    Modal.confirm({
      title: 'ยืนยันการเปลี่ยนแปลง',
      content: confirmation.confirmMessage,
      okText: 'ยืนยัน',
      cancelText: 'ยกเลิก',
      onOk: () => save(changes),
    })
  }

  return (
    <div className="mx-auto max-w-xl p-6">
      <Card>
        <Typography.Title level={4}>App Config</Typography.Title>
        <SchemaForm schema={schema} form={form} initialValues={values} onFinish={handleFinish} />
        <Button type="primary" loading={isPending} onClick={() => form.submit()}>
          บันทึก
        </Button>
      </Card>
    </div>
  )
}

export default PageAppConfigs
