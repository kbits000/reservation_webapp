import dayjs from 'dayjs';
import 'dayjs/locale/ar-sa';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale('ar-sa');

const reservationTimezone = 'Asia/Riyadh';

export type ReservationStatus = 'pending' | 'rejected' | 'cancelled' | 'confirmed';

export interface ReservationRow {
    public_id: string;
    key: string;
    date: string;
    start_time: string;
    end_time: string;
    reason: string;
    status: ReservationStatus;
    created_at: string;
    is_upcoming: boolean;
}

export type ReservationFilter = 'all' | 'pending' | 'confirmed' | 'past';

export const statusLabels: Record<ReservationStatus, string> = {
    pending: 'قيد الانتظار',
    cancelled: 'ملغي',
    rejected: 'مرفوض',
    confirmed: 'مؤكد',
};

export const statusColors: Record<ReservationStatus, string> = {
    pending: 'gold',
    cancelled: 'default',
    rejected: 'red',
    confirmed: 'green',
};

export const reservationFilterOptions: { label: string; value: ReservationFilter }[] = [
    { label: 'الكل', value: 'all' },
    { label: 'قيد الانتظار', value: 'pending' },
    { label: 'مؤكد', value: 'confirmed' },
    { label: 'السابقة', value: 'past' },
];

export function parseReservationFilter(value: string | null): ReservationFilter {
    return reservationFilterOptions.find((option) => option.value === value)?.value ?? 'all';
}

export function filterReservations(reservations: ReservationRow[], filter: ReservationFilter) {
    if (filter === 'all') {
        return reservations;
    }
    if (filter === 'past') {
        return reservations.filter((reservation) => !reservation.is_upcoming);
    }
    return reservations.filter((reservation) => reservation.is_upcoming && reservation.status === filter);
}

export function isActiveReservation(reservation: ReservationRow) {
    return reservation.is_upcoming && (reservation.status === 'pending' || reservation.status === 'confirmed');
}

export function findNextReservation(reservations: ReservationRow[]): ReservationRow | null {
    return reservations
        .filter(isActiveReservation)
        .sort((first, second) => first.start_time.localeCompare(second.start_time))[0] ?? null;
}

export function formatReservationDate(value: string) {
    return dayjs(value).tz(reservationTimezone).format('YYYY/MM/DD dddd');
}

export function formatReservationTime(value: string) {
    return dayjs(value).tz(reservationTimezone).format('hh:mm a');
}

export function formatReservationTimeRange(reservation: ReservationRow) {
    return `${formatReservationTime(reservation.start_time)} إلى ${formatReservationTime(reservation.end_time)}`;
}

export function formatReservationDateTime(value: string) {
    return dayjs(value).tz(reservationTimezone).format('YYYY/MM/DD hh:mm a');
}
