'use client'

import React, { useEffect, useState } from "react";
import { List, Button, Tag } from "antd";
const { Item } = List;
import {getAllAvailableTimeSlotsForDateServerAction} from '@/lib/actions/user_reservation_server_actions';
import dayjs from "dayjs";
import 'dayjs/locale/ar-sa' // import locale
dayjs.locale('ar-sa') // use locale
import utc from 'dayjs/plugin/utc' // import utc plugin
import timezone from 'dayjs/plugin/timezone' // import timezone plugin
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.tz.setDefault("Asia/Riyadh");

type TimeSlotStatus = 'available' | 'pending' | 'confirmed' | 'past';

interface TimeSlot {
    start_time: string;
    end_time: string;
    status: TimeSlotStatus;
}

const unavailableTimeSlotTags: Record<Exclude<TimeSlotStatus, 'available'>, { color: string; label: string }> = {
    pending: { color: 'warning', label: 'محجوز - قيد المراجعة' },
    confirmed: { color: 'default', label: 'محجوز' },
    past: { color: 'default', label: 'انتهى الوقت' },
};

export function ReservationTimeSlotsForDateList({dateInISO8601Format, timeSlotClickFunctionAction}: { dateInISO8601Format: string; timeSlotClickFunctionAction: (sto: string, eto: string) => void;}) {
    const [timeSlotsForDate, setTimeSlotsForDate] = useState<TimeSlot[] | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // generate list items of time slots
        async function fetchAllAvailableTimeSlotsForDate() {
            try {
                setLoading(true);
                const allTimeSlots = await getAllAvailableTimeSlotsForDateServerAction(dateInISO8601Format);
                setTimeSlotsForDate(allTimeSlots);
                setLoading(false);
            } catch {
                setTimeSlotsForDate(null);
                setLoading(false);
            }
        }

        fetchAllAvailableTimeSlotsForDate();
    }, [dateInISO8601Format]);

    const handleTimeSlotClick = (e: React.MouseEvent<HTMLElement, MouseEvent>) => {
        const parentNode = e.currentTarget.parentNode as HTMLElement;
        const startTime = parentNode.children[0].getAttribute('data-item-start-time');
        const endTime = parentNode.children[0].getAttribute('data-item-end-time');
        timeSlotClickFunctionAction(startTime!, endTime!);
    }

    return (
        <>
            <List
                loading={loading}
                itemLayout="vertical"
                header={<div>الاوقات:</div>}
                bordered
                dataSource={timeSlotsForDate || undefined}
                renderItem={(item) => (
                    <Item>
                        <Button
                            data-item-start-time={item.start_time}
                            data-item-end-time={item.end_time}
                            onClick={handleTimeSlotClick}
                            disabled={item.status !== 'available'}
                        >
                            {(dayjs(item.start_time)).tz("Asia/Riyadh").format('h:mm a')} إلى {(dayjs(item.end_time)).tz("Asia/Riyadh").format('h:mm a')}
                        </Button>
                        {item.status !== 'available' && (
                            <Tag color={unavailableTimeSlotTags[item.status].color} className='ms-2'>
                                {unavailableTimeSlotTags[item.status].label}
                            </Tag>
                        )}
                    </Item>
                )}
            />
        </>


    )
}



// {/*<Item>*/}
// {/*    <Button>من 10 إلى 11</Button>*/}
// {/*</Item>*/}
// {/*<Item>*/}
// {/*    <Button>من 11 إلى 12</Button>*/}
// {/*</Item>*/}
// {/*<Item>*/}
// {/*    <Button>من 12 إلى 13</Button>*/}
// {/*</Item>*/}
// {/*<Item>*/}
// {/*    <Button>من 13 إلى 14</Button>*/}
// {/*</Item>*/}
// {/*</List>*/}