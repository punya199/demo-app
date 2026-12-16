import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Result, Spin } from 'antd'
import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { appPath } from '../../../config/app-paths'
import { useGetMe, UserRole } from '../../../service'
import { apiClient } from '../../../utils/api-client'
import { checkRole } from '../../../utils/helper'
import { useCheckBillStore } from './check-bill-store'
import CheckBill, { SaveBody } from './CheckBill'
import { mockBill } from './mock-bill-data'
import { Bill } from './PageAllBill'

type GetBillResponse = {
  bill: Bill | null
}

const PageEditBill = () => {
  const { data: user, isPending: isUserPending } = useGetMe()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const params = useParams()
  const billId = params.billId
  // ให้แก้ไขข้อมูลตัวอย่างได้โดยไม่ต้อง login - บิลอื่นยังต้องเช็คสิทธิ์ ADMIN เหมือนปุ่ม Edit ที่หน้ารายการ
  const isMockBill = billId === String(mockBill.id)
  const canEdit = useMemo(
    () => isMockBill || checkRole(UserRole.ADMIN, user?.user?.role),
    [isMockBill, user?.user?.role]
  )

  useEffect(() => {
    if (isUserPending) return // รอโหลดสิทธิ์ผู้ใช้ก่อน ยังไม่ต้องเด้งออก
    if (!canEdit) {
      navigate(appPath.checkBillPage(), { replace: true })
    }
  }, [isUserPending, canEdit, navigate])

  const { data, isError, fetchStatus, refetch } = useQuery({
    queryKey: ['BillList', billId],
    queryFn: async () => {
      const { data } = await apiClient.get<GetBillResponse>(`/bills/${billId}`)
      return data
    },
    // บิลตัวอย่าง id ไม่ใช่ UUID จริง เรียก backend จริงไม่ได้ - ใช้ข้อมูลตัวอย่างตรงๆ ไม่ต้อง fetch
    enabled: !isMockBill,
    // หน้าแก้ไขต้องเริ่มจากข้อมูลล่าสุดเสมอ ไม่ใช้ cache - ไม่งั้นกด Save แล้วของเก่าจะทับของใหม่
    refetchOnMount: 'always',
    placeholderData: isMockBill ? { bill: mockBill } : undefined,
  })

  // ใส่ข้อมูลบิลลง store ก่อน mount CheckBill - ถ้าปล่อยให้ CheckBill sync เองใน useEffect
  // จะเห็นบิลเก่าที่ค้างใน store แวบหนึ่ง แล้วค่อยเล่น animation ลบ/เพิ่มรายการใหม่ทั้งหมด (หน้าดูหน่วง)
  // ทำครั้งเดียวต่อ billId เพื่อไม่ให้ refetch เบื้องหลังมาทับสิ่งที่กำลังแก้อยู่
  // รอให้ fetch จบก่อน (idle) เพราะระหว่าง refetch data ยังเป็นของเก่าจาก cache
  const bill = fetchStatus === 'idle' && !isError ? data?.bill : undefined
  const [hydratedBillId, setHydratedBillId] = useState<string>()
  useLayoutEffect(() => {
    if (!bill || hydratedBillId === billId) return
    useCheckBillStore.setState({ items: bill.items, friends: bill.friends, title: bill.title })
    setHydratedBillId(billId)
  }, [bill, billId, hydratedBillId])

  const onSave = async (body: SaveBody) => {
    if (isMockBill) {
      // ข้อมูลตัวอย่างเท่านั้น ไม่ต้องยิง API จริง
      return
    }
    await apiClient.put(`/bills/${billId}`, body)
    // ครอบคลุมทั้งหน้ารายการ หน้าแก้ไข และหน้าบันทึกเป็นรูป (key ขึ้นต้นด้วย BillList เหมือนกัน)
    void queryClient.invalidateQueries({ queryKey: ['BillList'] })
  }

  if (!canEdit) return null
  if (hydratedBillId !== billId) {
    // backend ตอบ bill: null (200) เมื่อบิลถูกลบไปแล้ว - ไม่ใช่ error แต่ก็ไม่มีอะไรให้แก้
    const isNotFound = !isError && data?.bill === null
    if ((isError || isNotFound) && fetchStatus === 'idle') {
      return (
        <Result
          status="error"
          title={isNotFound ? 'ไม่พบบิลนี้' : 'โหลดบิลไม่สำเร็จ'}
          subTitle={isNotFound ? 'บิลอาจถูกลบไปแล้ว' : 'กรุณาลองใหม่อีกครั้ง'}
          extra={[
            <Button key="retry" type="primary" onClick={() => void refetch()}>
              ลองใหม่
            </Button>,
            <Button key="back" onClick={() => navigate(appPath.checkBillPage())}>
              กลับหน้ารายการ
            </Button>,
          ]}
        />
      )
    }
    return (
      <div className="flex justify-center py-16">
        <Spin size="large" />
      </div>
    )
  }
  return <CheckBill bill={bill ?? undefined} onSave={onSave} />
}

export default PageEditBill
