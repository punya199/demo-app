export const ACCEPTED_MIME_TYPES = ['image/png', 'image/jpeg', 'application/pdf']

const ACCEPTED_EXTENSIONS = ['png', 'jpg', 'jpeg', 'pdf']

const extensionOf = (name = '') => (name.includes('.') ? name.split('.').pop()!.toLowerCase() : '')

// Some browsers/OSes give an empty MIME type; fall back to the extension only in that case.
export const isAcceptedFile = (file: { type?: string; name?: string }) =>
  file.type
    ? ACCEPTED_MIME_TYPES.includes(file.type)
    : ACCEPTED_EXTENSIONS.includes(extensionOf(file.name))

export const isPdfFile = (file: { type?: string; name?: string }) =>
  file.type ? file.type === 'application/pdf' : extensionOf(file.name) === 'pdf'
