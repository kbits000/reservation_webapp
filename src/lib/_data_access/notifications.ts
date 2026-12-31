import 'server-only'
import { auth } from "@/auth";
import { redirect } from 'next/navigation';
import mongoose, { ClientSession } from 'mongoose';
import dbConnect from '@/lib/dbConnect';
import NotificationsModel from '@/lib/database_models/notifications_model';
import UsersModel from '@/lib/database_models/users_model';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import 'dayjs/locale/ar-sa'
dayjs.extend(utc);
dayjs.extend(timezone);
const tz = "Asia/Riyadh";

export type NotificationLevel = 'info' | 'success' | 'warning' | 'error';

export interface NewNotificationData {
    level: NotificationLevel;
    message: string;
    link?: string;
    reservationId?: mongoose.Types.ObjectId;
}

export function formatReservationSlot(startTime: Date, endTime: Date) {
    const start = dayjs(startTime).tz(tz).locale('ar-sa');
    const end = dayjs(endTime).tz(tz).locale('ar-sa');
    return `${start.format('YYYY-MM-DD')} من ${start.format('h:mm a')} إلى ${end.format('h:mm a')}`;
}

function toNotificationDocument(userId: mongoose.Types.ObjectId, notificationData: NewNotificationData) {
    return {
        user: userId,
        level: notificationData.level,
        message: notificationData.message,
        link: notificationData.link,
        reservation: notificationData.reservationId,
    };
}

export async function addNotification(userId: mongoose.Types.ObjectId, notificationData: NewNotificationData, dbSession?: ClientSession) {
    try {
        await dbConnect();
        await NotificationsModel.create([toNotificationDocument(userId, notificationData)], { session: dbSession });
        return true;
    } catch {
        console.error('Failed to add notification');
        return false;
    }
}

export async function addNotificationToAdmins(notificationData: NewNotificationData, dbSession?: ClientSession) {
    try {
        await dbConnect();
        const admins = await UsersModel.find({ role: 'admin' }, '_id').session(dbSession ?? null).lean() as Array<{ _id: mongoose.Types.ObjectId }>;

        if (admins.length === 0) {
            return true;
        }

        await NotificationsModel.insertMany(
            admins.map((admin) => toNotificationDocument(admin._id, notificationData)),
            { session: dbSession }
        );
        return true;
    } catch {
        console.error('Failed to add notifications to admins');
        return false;
    }
}

async function requireCurrentUserEmail() {
    const authSession = await auth();
    if (!authSession) {
        redirect('/api/auth/signin');
    }

    return authSession.user?.email ?? null;
}

async function getUserIdByEmail(userEmail: string | null) {
    if (!userEmail) {
        return null;
    }

    await dbConnect();
    const user = await UsersModel.findOne(
        { email: userEmail },
        '_id'
    ).lean() as { _id: mongoose.Types.ObjectId } | null;

    return user?._id ?? null;
}

export async function getCurrentUserNotifications() {
    const userEmail = await requireCurrentUserEmail();

    try {
        const userId = await getUserIdByEmail(userEmail);
        if (!userId) {
            return null;
        }

        const [notifications, unreadCount] = await Promise.all([
            NotificationsModel.find(
                { user: userId },
                'level message link is_read createdAt'
            ).sort({ createdAt: -1 }).limit(20).lean(),
            NotificationsModel.countDocuments({ user: userId, is_read: false }),
        ]);

        return {
            unread_count: unreadCount,
            notifications: notifications.map((notification) => ({
                id: String(notification._id),
                level: notification.level as NotificationLevel,
                message: notification.message as string,
                link: (notification.link as string | undefined) ?? null,
                is_read: Boolean(notification.is_read),
                created_at: (notification.createdAt as Date).toISOString(),
            })),
        };
    } catch {
        return null;
    }
}

export async function updateNotificationReadStatus() {
    const userEmail = await requireCurrentUserEmail();

    try {
        const userId = await getUserIdByEmail(userEmail);
        if (!userId) {
            return null;
        }

        await NotificationsModel.updateMany(
            { user: userId, is_read: false },
            { $set: { is_read: true, read_time: new Date() } }
        );
        return true;
    } catch {
        return null;
    }
}

export async function deleteNotification() {
    const session = await auth()
    if (!session) {
        redirect('/api/auth/signin');
    }
}
