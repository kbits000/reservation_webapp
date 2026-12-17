'use client'

import '@ant-design/v5-patch-for-react-19';
import Link from 'next/link';
import { Button, Card, Empty, Statistic, Tag } from 'antd';

import {
    filterReservations,
    findNextReservation,
    formatReservationDate,
    formatReservationTimeRange,
    statusColors,
    statusLabels,
} from '@/components/ui/user_pages/reservations/reservation_display';
import type { ReservationFilter, ReservationRow } from '@/components/ui/user_pages/reservations/reservation_display';

const summaryCards: { title: string; filter: ReservationFilter }[] = [
    { title: 'طلبات قيد الانتظار', filter: 'pending' },
    { title: 'حجوزات مؤكدة', filter: 'confirmed' },
    { title: 'حجوزات سابقة', filter: 'past' },
];

export default function UserHome({ reservations }: { reservations: ReservationRow[] }) {
    const nextReservation = findNextReservation(reservations);

    return (
        <div className='flex flex-col gap-6 pt-6'>
            <Card title="حجزك القادم">
                {nextReservation ? (
                    <div className='flex flex-wrap items-center justify-between gap-4'>
                        <div>
                            <div className='text-lg font-bold'>{formatReservationDate(nextReservation.start_time)}</div>
                            <div>{formatReservationTimeRange(nextReservation)}</div>
                            <div className='break-words text-gray-600'>{nextReservation.reason}</div>
                        </div>
                        <Tag color={statusColors[nextReservation.status]}>
                            {statusLabels[nextReservation.status]}
                        </Tag>
                    </div>
                ) : (
                    <Empty description="لا يوجد لديك حجز قادم">
                        <Link href="/reservation">
                            <Button>احجز موعدك الآن</Button>
                        </Link>
                    </Empty>
                )}
            </Card>

            <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
                {summaryCards.map((summaryCard) => (
                    <Link key={summaryCard.filter} href={`/user/reservations?filter=${summaryCard.filter}`}>
                        <Card hoverable>
                            <Statistic
                                title={summaryCard.title}
                                value={filterReservations(reservations, summaryCard.filter).length}
                            />
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
}
