import { Card, Flex, Spin, Typography } from 'antd'
import dayjs from 'dayjs'
import { keyBy, orderBy, uniqBy } from 'lodash'
import { useEffect, useMemo, useRef } from 'react'
import { HouseRentActions } from './HouseRentActions'
import { getHouseRentTotal } from './house-rent-helper'
import { useGetHouseRentInfiniteList, useGetUserOptions } from './house-rent-service'

// Mobile list. Pages in 10 at a time as the bottom sentinel scrolls into view.
export const HouseRentCardList = () => {
  const { data, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useGetHouseRentInfiniteList()
  const { data: userOptions } = useGetUserOptions()

  const userOptionsHash = useMemo(
    () => keyBy(userOptions?.options, 'value'),
    [userOptions?.options]
  )
  // de-dupe by id: rows inserted mid-scroll can shift offset pages and repeat an item
  const items = useMemo(
    () => uniqBy(data?.pages.flatMap((page) => page.houseRents) ?? [], 'id'),
    [data]
  )

  const sentinelRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = sentinelRef.current
    if (!el || !hasNextPage) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage()
      },
      { rootMargin: '200px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, items.length])

  if (isLoading) {
    return (
      <Flex justify="center" className="py-8">
        <Spin />
      </Flex>
    )
  }

  return (
    <Flex vertical gap={12}>
      {items.map((item) => (
        <Card
          key={item.id}
          size="small"
          title={item.name}
          extra={<Typography.Text strong>{getHouseRentTotal(item)}</Typography.Text>}
          actions={[<HouseRentActions key="actions" houseRentId={item.id} />]}
        >
          <Flex vertical gap={2}>
            <Typography.Text type="secondary">
              เดือน: {item.rents.map((r) => dayjs(r.month).format('MM/YYYY')).join(', ')}
            </Typography.Text>
            <Typography.Text type="secondary">
              ผู้เช่า:{' '}
              {orderBy(item.members.map((m) => userOptionsHash[m.userId]?.label || '')).join(', ')}
            </Typography.Text>
            <Typography.Text type="secondary">
              แก้ไขล่าสุด: {dayjs(item.updatedAt).format('DD/MM/YYYY HH:mm')}
            </Typography.Text>
          </Flex>
        </Card>
      ))}
      {items.length === 0 && (
        <Typography.Text type="secondary" className="py-8 text-center">
          ไม่มีข้อมูล
        </Typography.Text>
      )}
      <div ref={sentinelRef} />
      {isFetchingNextPage && (
        <Flex justify="center">
          <Spin />
        </Flex>
      )}
    </Flex>
  )
}
