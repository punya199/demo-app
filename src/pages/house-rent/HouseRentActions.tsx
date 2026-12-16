import { CopyOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons'
import { Button, Flex, Modal } from 'antd'
import { Link } from 'react-router-dom'
import { appPath } from '../../config/app-paths'
import { useGetFeaturePermissionAction } from '../../service'
import { EnumPermissionFeatureName } from '../../services/permission/permission.params'
import { useDeleteHouseRent } from './house-rent-service'

export const HouseRentActions = ({ houseRentId }: { houseRentId: string }) => {
  const { data: permissionAction } = useGetFeaturePermissionAction(
    EnumPermissionFeatureName.HOUSE_RENT
  )
  const { mutate: deleteHouseRent } = useDeleteHouseRent()

  return (
    <Flex gap={4} justify="center">
      {permissionAction?.canRead && (
        <Link
          to={appPath.houseRentDetail({ param: { houseRentId } })}
          onMouseOver={() => {
            import('./PageHouseRentDetail')
          }}
        >
          <Button type="link" icon={<EyeOutlined />} title="ดูรายละเอียด" />
        </Link>
      )}
      {permissionAction?.canCreate && (
        <Link
          to={appPath.houseRentDetailClone({ param: { houseRentId } })}
          onMouseOver={() => {
            import('./PageHouseRentDetailClone')
          }}
        >
          <Button type="link" icon={<CopyOutlined />} title="คัดลอก" />
        </Link>
      )}
      {permissionAction?.canDelete && (
        // Link only for matching markup/styling; navigation is cancelled so the confirm modal runs.
        <Link
          to="#"
          onClick={(e) => {
            e.preventDefault()
            Modal.confirm({
              title: 'ยืนยันการลบ',
              content: 'คุณต้องการลบรายการนี้หรือไม่',
              onOk: () => deleteHouseRent(houseRentId),
            })
          }}
        >
          <Button type="link" icon={<DeleteOutlined />} title="ลบ" danger />
        </Link>
      )}
    </Flex>
  )
}
