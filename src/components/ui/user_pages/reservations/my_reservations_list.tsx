'use client'

import '@ant-design/v5-patch-for-react-19';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Card, Empty, List, message, Popconfirm, Segmented, Space, Table, Tag } from 'antd';
import type { TableColumnsType } from 'antd';

import { cancelCurrentUserReservationServerAction } from '@/lib/actions/user_reservation_server_actions';
import {
    filterReservations,
    formatReservationDate,
    formatReservationDateTime,
    formatReservationTime,
    formatReservationTimeRange,
    isActiveReservation,
    parseReservationFilter,
    reservationFilterOptions,
    statusColors,
    statusLabels,
} from '@/components/ui/user_pages/reservations/reservation_display';
import type { ReservationFilter, ReservationRow, ReservationStatus } from '@/components/ui/user_pages/reservations/reservation_display';

export default function MyReservationsList({
    initialReservations
}: {
    initialReservations: ReservationRow[];
}) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const activeFilter = parseReservationFilter(searchParams.get('filter'));
    const [messageApi, contextHolder] = message.useMessage();
    const [reservations, setReservations] = useState<ReservationRow[]>(initialReservations);
    const [cancellingReservationPublicId, setCancellingReservationPublicId] = useState<string | null>(null);

    useEffect(() => {
        setReservations(initialReservations);
    }, [initialReservations]);

    const handleRefresh = () => {
        router.refresh();
    };

    const handleFilterChange = (filter: ReservationFilter) => {
        window.history.replaceState(null, '', filter === 'all' ? '/user/reservations' : `/user/reservations?filter=${filter}`);
    };

    const handleCancelReservation = async (reservationPublicId: string) => {
        setCancellingReservationPublicId(reservationPublicId);

        try {
            const result = await cancelCurrentUserReservationServerAction(reservationPublicId);

            if (result) {
                setReservations((currentReservations) =>
                    currentReservations.map((reservation) =>
                        reservation.public_id === reservationPublicId
                            ? { ...reservation, status: 'cancelled' }
                            : reservation
                    )
                );
                messageApi.open({
                    type: 'success',
                    content: 'تم إلغاء الطلب بنجاح',
                    duration: 6,
                });
                router.refresh();
                return;
            }

            messageApi.open({
                type: 'error',
                content: 'تعذر إلغاء الطلب. قد يكون قد تغيرت حالته أو بدأ موعده بالفعل.',
                duration: 6,
            });
        } catch {
            messageApi.open({
                type: 'error',
                content: 'حدث خطأ أثناء محاولة إلغاء الطلب',
                duration: 6,
            });
        } finally {
            setCancellingReservationPublicId(null);
        }
    };

    const renderStatusTag = (status: ReservationStatus) => (
        <Tag color={statusColors[status]}>
            {statusLabels[status]}
        </Tag>
    );

    const renderCancelButton = (reservation: ReservationRow) => {
        if (!isActiveReservation(reservation)) {
            return null;
        }

        return (
            <Popconfirm
                title="هل تريد إلغاء هذا الطلب؟"
                description={`${formatReservationDate(reservation.start_time)}، ${formatReservationTimeRange(reservation)}`}
                okText="نعم"
                cancelText="لا"
                onConfirm={() => handleCancelReservation(reservation.public_id)}
            >
                <Button
                    danger
                    loading={cancellingReservationPublicId === reservation.public_id}
                >
                    إلغاء الطلب
                </Button>
            </Popconfirm>
        );
    };

    const renderDetailsButton = (reservation: ReservationRow) => (
        <Link href={`/user/reservations/${reservation.public_id}`}>
            <Button>التفاصيل</Button>
        </Link>
    );

    const columns: TableColumnsType<ReservationRow> = [
        {
            title: 'التاريخ',
            dataIndex: 'date',
            key: 'date',
            render: (value: string) => formatReservationDate(value),
        },
        {
            title: 'بداية الوقت',
            dataIndex: 'start_time',
            key: 'start_time',
            render: (value: string) => formatReservationTime(value),
        },
        {
            title: 'نهاية الوقت',
            dataIndex: 'end_time',
            key: 'end_time',
            render: (value: string) => formatReservationTime(value),
        },
        {
            title: 'سبب الحجز',
            dataIndex: 'reason',
            key: 'reason',
        },
        {
            title: 'وقت الطلب',
            dataIndex: 'created_at',
            key: 'created_at',
            render: (value: string) => formatReservationDateTime(value),
        },
        {
            title: 'الحالة',
            dataIndex: 'status',
            key: 'status',
            render: (value: ReservationStatus) => renderStatusTag(value),
        },
        {
            title: 'الإجراء',
            key: 'action',
            render: (_, record) => (
                <Space>
                    {renderDetailsButton(record)}
                    {renderCancelButton(record)}
                </Space>
            ),
        },
    ];

    const visibleReservations = filterReservations(reservations, activeFilter);
    const emptyList = (
        <Empty description={activeFilter === 'all' ? 'لا توجد طلبات حجز حتى الآن' : 'لا توجد طلبات حجز مطابقة'} />
    );

    return (
        <div className='pt-4'>
            {contextHolder}

            <div className='flex flex-wrap items-center gap-3 pb-4'>
                <Segmented
                    options={reservationFilterOptions}
                    value={activeFilter}
                    onChange={handleFilterChange}
                />
                <Button type="primary" onClick={handleRefresh}>
                    تحديث القائمة
                </Button>
            </div>

            <div className='hidden md:block'>
                <Table
                    columns={columns}
                    dataSource={visibleReservations}
                    locale={{ emptyText: emptyList }}
                    pagination={{ pageSize: 10 }}
                    scroll={{ x: 'max-content' }}
                    rowKey="public_id"
                />
            </div>

            <div className='md:hidden'>
                <List
                    dataSource={visibleReservations}
                    locale={{ emptyText: emptyList }}
                    pagination={{ pageSize: 10, hideOnSinglePage: true }}
                    rowKey="public_id"
                    split={false}
                    renderItem={(reservation) => (
                        <Card
                            className='!mb-4'
                            size="small"
                            title={formatReservationDate(reservation.start_time)}
                            extra={renderStatusTag(reservation.status)}
                        >
                            <div className='flex flex-col gap-2'>
                                <div className='font-bold'>{formatReservationTimeRange(reservation)}</div>
                                <div className='break-words'>سبب الحجز: {reservation.reason}</div>
                                <div className='text-gray-600'>وقت الطلب: {formatReservationDateTime(reservation.created_at)}</div>
                                <Space>
                                    {renderDetailsButton(reservation)}
                                    {renderCancelButton(reservation)}
                                </Space>
                            </div>
                        </Card>
                    )}
                />
            </div>
        </div>
    );
}
