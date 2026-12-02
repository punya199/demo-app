import type { IAppConfigSchema } from '../../services/app-config/app-config.query'

const isEditable = (field: IAppConfigSchema['properties'][string]) =>
  !!field.enum || ['boolean', 'string', 'number', 'integer'].includes(field.type ?? '')

// Keys whose value changed, limited to editable fields: this is what gets PATCHed.
export const getChanges = (
  schema: IAppConfigSchema,
  current: Record<string, unknown>,
  values: Record<string, unknown>
) =>
  Object.fromEntries(
    Object.entries(schema.properties)
      .filter(([key, field]) => isEditable(field) && values[key] !== current[key])
      .map(([key]) => [key, values[key]])
  )

// The first changed field whose new value matches its `confirmWhen`, if any.
export const findConfirmation = (schema: IAppConfigSchema, changes: Record<string, unknown>) =>
  Object.entries(changes)
    .map(([key, value]) => ({ field: schema.properties[key], value }))
    .find(({ field, value }) => field.confirmMessage && field.confirmWhen === value)?.field
