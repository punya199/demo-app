import { Form, Input, InputNumber, Select, Switch, Typography } from 'antd'
import type { FormInstance } from 'antd'
import type { IAppConfigField, IAppConfigSchema } from '../../services/app-config/app-config.query'

// One antd control per JSON Schema property. Only boolean / string / number / enum are editable;
// anything else (arrays, objects) is shown read-only as JSON. Returns the control itself (not a
// wrapper component) because Form.Item injects value/onChange into its direct child.
const renderControl = (field: IAppConfigField) => {
  if (field.enum) {
    return <Select options={field.enum.map((v) => ({ value: v as string, label: String(v) }))} />
  }
  switch (field.type) {
    case 'boolean':
      return <Switch />
    case 'string':
      return <Input />
    case 'number':
    case 'integer':
      return <InputNumber min={field.minimum} max={field.maximum} style={{ width: '100%' }} />
    default:
      return null
  }
}

interface ISchemaFormProps {
  schema: IAppConfigSchema
  form: FormInstance
  initialValues: Record<string, unknown>
  onFinish: (values: Record<string, unknown>) => void
}

export const SchemaForm = ({ schema, form, initialValues, onFinish }: ISchemaFormProps) => (
  <Form form={form} layout="vertical" initialValues={initialValues} onFinish={onFinish}>
    {Object.entries(schema.properties).map(([key, field]) => {
      const control = renderControl(field)
      return (
        <Form.Item
          key={key}
          name={control ? key : undefined}
          label={field.title ?? key}
          extra={field.description}
          valuePropName={field.type === 'boolean' ? 'checked' : 'value'}
        >
          {control ?? <Typography.Text code>{JSON.stringify(initialValues[key])}</Typography.Text>}
        </Form.Item>
      )
    })}
  </Form>
)
