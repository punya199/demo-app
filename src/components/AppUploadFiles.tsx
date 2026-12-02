import { FilePdfOutlined, PlusOutlined } from '@ant-design/icons'
import type { GetProp, UploadFile, UploadProps } from 'antd'
import { Image, Modal, message, theme, Upload } from 'antd'
import { UploadChangeParam } from 'antd/es/upload/interface'
import { get } from 'lodash'
import { useCallback, useMemo, useState } from 'react'
import { appConfig } from '../config/app-config'
import { IHouseRentFormValues } from '../pages/house-rent/house-rent-interface'
import { ACCEPTED_MIME_TYPES, isAcceptedFile, isPdfFile } from './upload-file-type'

type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0]

const getBase64 = (file: FileType): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (error) => reject(error)
  })

interface IAppUploadFilesProps {
  value?: IHouseRentFormValues['attachments']
  onChange?: (value: IHouseRentFormValues['attachments']) => void
  disabled?: boolean
}

export const AppUploadFiles = (props: IAppUploadFilesProps) => {
  const { value, onChange, disabled } = props
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewImage, setPreviewImage] = useState('')
  const [pdfPreview, setPdfPreview] = useState<{ url: string; name?: string }>()
  const { token } = theme.useToken()

  const fileList = useMemo((): UploadFile[] => {
    return [...(value || [])]
  }, [value])

  const handlePreview = useCallback(async (file: UploadFile) => {
    if (isPdfFile(file)) {
      // a just-picked file has no server url yet: show it from the local file
      const url =
        file.url || (file.originFileObj ? URL.createObjectURL(file.originFileObj) : undefined)
      if (url) setPdfPreview({ url, name: file.name })
      return
    }

    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj as FileType)
    }

    setPreviewImage(file.url || (file.preview as string))
    setPreviewOpen(true)
  }, [])

  const closePdfPreview = useCallback(() => {
    if (pdfPreview?.url.startsWith('blob:')) URL.revokeObjectURL(pdfPreview.url)
    setPdfPreview(undefined)
  }, [pdfPreview])

  const beforeUpload = useCallback((file: FileType) => {
    if (!isAcceptedFile(file)) {
      message.error('รองรับเฉพาะไฟล์รูปภาพ (PNG, JPEG) หรือ PDF เท่านั้น')
      return Upload.LIST_IGNORE
    }
    return true
  }, [])

  const handleChange = useCallback(
    (info: UploadChangeParam<UploadFile<unknown>>) => {
      onChange?.(
        info.fileList.map((file) => {
          const attachmentId = get(file, 'response.id')
          if (attachmentId) {
            file.uid = attachmentId
            file.url = `${appConfig().VITE_API_DOMAIN}/attachments/${attachmentId}/file`
          }
          return file
        })
      )
    },
    [onChange]
  )

  const uploadButton = useMemo(
    () => (
      <button style={{ border: 0, background: 'none' }} type="button">
        <PlusOutlined />
        <div style={{ marginTop: 8 }}>Upload</div>
      </button>
    ),
    []
  )

  return (
    <>
      <Upload
        action={`${appConfig().VITE_API_DOMAIN}/attachments/upload`}
        accept={ACCEPTED_MIME_TYPES.join(',')}
        beforeUpload={beforeUpload}
        withCredentials={true}
        listType="picture-card"
        fileList={fileList}
        onPreview={handlePreview}
        onChange={handleChange}
        disabled={disabled}
        iconRender={() => <FilePdfOutlined style={{ fontSize: 28, color: token.colorPrimary }} />}
      >
        {(value?.length && value?.length >= 8) || disabled ? null : uploadButton}
      </Upload>
      <Modal
        open={!!pdfPreview}
        title={pdfPreview?.name}
        onCancel={closePdfPreview}
        destroyOnHidden
        width="min(960px, 95vw)"
        footer={
          <a href={pdfPreview?.url} target="_blank" rel="noopener noreferrer">
            เปิดในแท็บใหม่
          </a>
        }
      >
        {pdfPreview && (
          <iframe
            title={pdfPreview.name}
            src={pdfPreview.url}
            className="h-[75vh] w-full border-0"
          />
        )}
      </Modal>
      {previewImage && (
        <Image
          wrapperStyle={{ display: 'none' }}
          preview={{
            visible: previewOpen,
            onVisibleChange: (visible) => setPreviewOpen(visible),
            afterOpenChange: (visible) => !visible && setPreviewImage(''),
          }}
          src={previewImage}
        />
      )}
    </>
  )
}
