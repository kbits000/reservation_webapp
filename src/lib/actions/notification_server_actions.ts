'use server';

import { auth } from "@/auth";
import { redirect } from 'next/navigation';
import {
    getCurrentUserNotifications,
    updateNotificationReadStatus
} from "@/lib/_data_access/notifications";

export async function getCurrentUserNotificationsServerAction() {
    const session = await auth();
    if (!session) {
        redirect('/api/auth/signin');
    }

    try {
        return await getCurrentUserNotifications();
    } catch {
        return null;
    }
}

export async function markCurrentUserNotificationsAsReadServerAction() {
    const session = await auth();
    if (!session) {
        redirect('/api/auth/signin');
    }

    try {
        return await updateNotificationReadStatus();
    } catch {
        return null;
    }
}
