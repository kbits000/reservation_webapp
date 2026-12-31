"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BellOutlined } from "@ant-design/icons";
import { Badge, Dropdown } from "antd";
import dayjs from "dayjs";
import 'dayjs/locale/ar-sa'
import relativeTime from 'dayjs/plugin/relativeTime'
import {
  getCurrentUserNotificationsServerAction,
  markCurrentUserNotificationsAsReadServerAction
} from "@/lib/actions/notification_server_actions";
dayjs.extend(relativeTime);

const notificationsPollingIntervalInMs = 30000;

type NotificationLevel = 'info' | 'success' | 'warning' | 'error';

interface NotificationItem {
  id: string;
  level: NotificationLevel;
  message: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

const notificationLevelDotColors: Record<NotificationLevel, string> = {
  info: 'bg-blue-500',
  success: 'bg-green-500',
  warning: 'bg-amber-500',
  error: 'bg-red-500',
};

function NotificationRow({ notification }: { notification: NotificationItem }) {
  const content = (
    <div className={`flex gap-3 px-4 py-3 ${notification.is_read ? '' : 'bg-blue-50'}`}>
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notificationLevelDotColors[notification.level]}`} />
      <div className="min-w-0">
        <div className="text-sm text-gray-900">{notification.message}</div>
        <div className="mt-1 text-xs text-gray-500">{dayjs(notification.created_at).locale('ar-sa').fromNow()}</div>
      </div>
    </div>
  );

  if (!notification.link) {
    return content;
  }

  return (
    <Link href={notification.link} className="block hover:bg-gray-50">
      {content}
    </Link>
  );
}

export default function NotificationsBell() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    const result = await getCurrentUserNotificationsServerAction();
    if (result) {
      setNotifications(result.notifications);
      setUnreadCount(result.unread_count);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const pollingInterval = setInterval(loadNotifications, notificationsPollingIntervalInMs);
    return () => clearInterval(pollingInterval);
  }, [loadNotifications]);

  const handleOpenChange = async (open: boolean) => {
    if (!open || unreadCount === 0) {
      return;
    }

    setUnreadCount(0);
    await markCurrentUserNotificationsAsReadServerAction();
  };

  return (
    <Dropdown
      trigger={['click']}
      onOpenChange={handleOpenChange}
      popupRender={() => (
        <div dir="rtl" className="w-80 overflow-hidden rounded-lg bg-white shadow-lg">
          <div className="border-b px-4 py-3 font-bold text-gray-900">الإشعارات</div>
          {notifications.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-gray-500">لا توجد إشعارات</div>
          ) : (
            <div className="max-h-96 divide-y overflow-y-auto">
              {notifications.map((notification) => (
                <NotificationRow key={notification.id} notification={notification} />
              ))}
            </div>
          )}
        </div>
      )}
    >
      <button
        type="button"
        aria-label={unreadCount > 0 ? `الإشعارات، ${unreadCount} غير مقروءة` : 'الإشعارات'}
        className="flex cursor-pointer items-center leading-normal"
      >
        <Badge count={unreadCount} size="small">
          <BellOutlined className="text-xl" />
        </Badge>
      </button>
    </Dropdown>
  );
}
