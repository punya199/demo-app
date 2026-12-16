import { PlusOutlined, ProjectOutlined } from '@ant-design/icons'
import { css } from '@emotion/react'
import { Button, Flex, Grid, Typography, theme } from 'antd'
import { Link } from 'react-router-dom'
import { appPath } from '../../config/app-paths'
import { useGetFeaturePermissionAction } from '../../service'
import { EnumPermissionFeatureName } from '../../services/permission/permission.params'
import { HouseRentCardList } from './HouseRentCardList'
import { HouseRentTable } from './HouseRentTable'

export const PageHouseRent = () => {
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const { data: permissionAction } = useGetFeaturePermissionAction(
    EnumPermissionFeatureName.HOUSE_RENT
  )

  const header = (
    <Flex justify="space-between" align="center" gap={8} wrap>
      <Typography.Title level={4}>รายการค่าเช่าบ้าน</Typography.Title>
      <Flex gap={8} align="center" justify="center">
        <Link
          to={appPath.houseRentOverview()}
          onMouseOver={() => {
            import('./PageHouseRentOverview')
          }}
        >
          <Button type="link" icon={<ProjectOutlined />} title="ดูสรุป" />
        </Link>
        {permissionAction?.canCreate && (
          <Link to={appPath.houseRentCreate()}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onMouseEnter={() => {
                import('./PageHouseRentCreate')
              }}
            >
              เพิ่มรายการ
            </Button>
          </Link>
        )}
      </Flex>
    </Flex>
  )

  return (
    <div
      className="space-y-4 px-2 py-4 md:p-4"
      css={css`
        background-color: ${token.colorBgLayout};
        min-height: 100%;
      `}
    >
      {/* Render nothing until the breakpoint is known, so only one list ever fetches. */}
      {screens.md === true && <HouseRentTable title={header} />}
      {screens.md === false && (
        <>
          <div
            className="sticky top-0 z-10 -mx-2 mb-4 px-2 py-2"
            style={{ backgroundColor: token.colorBgLayout }}
          >
            {header}
          </div>
          <HouseRentCardList />
        </>
      )}
    </div>
  )
}
