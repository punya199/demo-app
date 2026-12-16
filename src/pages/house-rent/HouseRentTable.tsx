import { Table, TableColumnType } from 'antd'
import dayjs from 'dayjs'
import { keyBy } from 'lodash'
import { ReactNode, useMemo } from 'react'
import { useTableQueryParams } from '../../utils/use-table-query-params'
import { HouseRentActions } from './HouseRentActions'
import { getHouseRentTotal } from './house-rent-helper'
import { IHouseRentDetailData, IHouseRentMemberData } from './house-rent-interface'
import {
  IHouseRentDataResponse,
  useGetHouseRentList,
  useGetUserOptions,
} from './house-rent-service'

// Desktop list. Fetches the full list in one request.
export const HouseRentTable = ({ title }: { title: ReactNode }) => {
  const { data: houseRentListData, isLoading } = useGetHouseRentList()
  const { data: userOptions } = useGetUserOptions()
  const { getPagination } = useTableQueryParams()
  const pagination = getPagination(houseRentListData?.houseRents.length ?? 0)
  const current = pagination.current ?? 1
  const pageSize = pagination.pageSize ?? 10

  const userOptionsHash = useMemo(
    () => keyBy(userOptions?.options, 'value'),
    [userOptions?.options]
  )

  const columns = useMemo(
    (): TableColumnType<IHouseRentDataResponse>[] => [
      {
        title: 'ลำดับ',
        dataIndex: 'id',
        key: 'id',
        // index counts rows within the current page, so add the rows of the pages before it
        render: (_, __, index) => (current - 1) * pageSize + index + 1,
      },
      {
        title: 'ชื่อรายการ',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: 'เดือน',
        dataIndex: 'rents',
        key: 'rents',
        align: 'center',
        render: (value: IHouseRentDetailData[]) =>
          value.map((item) => dayjs(item.month).format('MM/YYYY')).join(', '),
      },
      {
        title: 'ผู้เช่า',
        dataIndex: 'members',
        key: 'members',
        align: 'center',
        render: (value: IHouseRentMemberData[]) =>
          value.map((item) => userOptionsHash[item.userId]?.label || '').join(', '),
      },
      {
        title: 'ยอดรวม',
        dataIndex: 'total',
        key: 'total',
        align: 'right',
        render: (_value, record: IHouseRentDataResponse) => getHouseRentTotal(record),
      },
      {
        title: 'วันที่สร้าง',
        dataIndex: 'createdAt',
        key: 'createdAt',
        align: 'center',
        render: (value) => dayjs(value).format('DD/MM/YYYY HH:mm'),
      },
      {
        title: 'วันที่แก้ไขล่าสุด',
        dataIndex: 'updatedAt',
        key: 'updatedAt',
        align: 'center',
        render: (value) => dayjs(value).format('DD/MM/YYYY HH:mm'),
      },
      {
        title: 'จัดการ',
        dataIndex: 'id',
        key: 'id',
        align: 'center',
        render: (value) => <HouseRentActions houseRentId={value} />,
      },
    ],
    [userOptionsHash, current, pageSize]
  )

  return (
    <Table
      title={() => title}
      rowKey="id"
      tableLayout="fixed"
      dataSource={houseRentListData?.houseRents}
      columns={columns}
      loading={isLoading}
      pagination={pagination}
    />
  )
}
