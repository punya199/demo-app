import { Card, Col, Form, Grid, Row, Select, Typography } from 'antd'
import dayjs from 'dayjs'
import { useState } from 'react'

import { AppUploadFiles } from '../../components/AppUploadFiles'
import { mapAttachmentToUploadFile } from './house-rent-helper'
import { IHouseRentFormValues } from './house-rent-interface'
import { useGetPrevRentOptions } from './house-rent-service'

const monthLabel = (month: unknown) => dayjs(month as string).format('MM/YYYY')

// Upload section: house-level files + files of one month at a time.
export const HouseRentAttachments = ({ viewMode }: { viewMode?: boolean }) => {
  const { md } = Grid.useBreakpoint()
  const form = Form.useFormInstance<IHouseRentFormValues>()
  const rents = Form.useWatch('rents', form)
  const [rentId, setRentId] = useState<string>()

  const rentIndex = rents?.findIndex((rent) => rent.id === rentId) ?? -1
  // preserve: the field is only registered while the picker is rendered, but read-only mode still
  // needs the saved value to decide whether to show it.
  const prevRentId = Form.useWatch('prevRentDetailId', { form, preserve: true })
  const { data: prevRentOptions } = useGetPrevRentOptions(Form.useWatch('id', form))
  const prevFiles = prevRentOptions
    ?.find((option) => option.value === prevRentId)
    ?.attachments.map(mapAttachmentToUploadFile)

  return (
    <Card size={md ? 'default' : 'small'}>
      <Typography.Title level={4}>อัปโหลดไฟล์รูปภาพ/เอกสาร PDF</Typography.Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Typography.Text strong>ทั่วไป</Typography.Text>
          <Form.Item name="attachments">
            <AppUploadFiles />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Typography.Text strong>รายเดือน</Typography.Text>
          <Select
            className="w-full"
            placeholder="เลือกเดือน"
            value={rentIndex >= 0 ? rentId : undefined}
            onChange={setRentId}
            options={rents?.map((rent) => ({ value: rent.id, label: monthLabel(rent.month) }))}
          />
          {rentIndex >= 0 && (
            <Form.Item name={['rents', rentIndex, 'files']} className="mt-2">
              <AppUploadFiles />
            </Form.Item>
          )}
        </Col>
      </Row>
      {(!viewMode || prevRentId) && (
        <>
          <Typography.Text strong>ดูไฟล์จากเดือนก่อนหน้า</Typography.Text>
          <Form.Item name="prevRentDetailId" className="mt-1">
            <Select
              allowClear
              className="w-full md:w-60"
              placeholder="เลือกเดือนที่ต้องการดูไฟล์"
              options={prevRentOptions?.map(({ value, label }) => ({ value, label }))}
            />
          </Form.Item>
          {prevFiles && <AppUploadFiles value={prevFiles} disabled />}
        </>
      )}
    </Card>
  )
}
