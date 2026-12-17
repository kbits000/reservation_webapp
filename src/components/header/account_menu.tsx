"use client";

import Link from "next/link";
import { DownOutlined } from "@ant-design/icons";
import { Avatar, Dropdown } from "antd";
import type { MenuProps } from "antd";

interface AccountMenuProps {
  name: string;
  email: string;
  userRole: string;
}

export default function AccountMenu({ name, email, userRole }: AccountMenuProps) {
  const displayName = name || email;
  const firstLetter = Array.from(displayName.trim())[0]?.toUpperCase();

  const items: MenuProps['items'] = [
    {
      type: 'group',
      key: 'signed_in_as',
      label: (
        <div className="max-w-60">
          <div className="text-xs text-gray-500">مسجل الدخول باسم</div>
          <div className="truncate font-bold text-gray-900">{displayName}</div>
          {name && <div className="truncate text-gray-600"><bdi>{email}</bdi></div>}
        </div>
      ),
    },
    {
      type: 'divider',
    },
    {
      label: <Link href={userRole === "admin" ? "/admin" : "/user"}>الحساب</Link>,
      key: 'account',
    },
    {
      label: <Link href="/user/reservations">حجوزاتي</Link>,
      key: 'reservations',
    },
    {
      label: <Link href="/api/auth/signout">تسجيل الخروج</Link>,
      key: 'sign_out',
    },
  ];

  return (
    <Dropdown menu={{ items }} trigger={['click']}>
      <button
        type="button"
        aria-label={`قائمة الحساب، مسجل الدخول باسم ${displayName}`}
        className="flex cursor-pointer items-center gap-2 leading-normal"
      >
        <Avatar className="shrink-0" style={{ backgroundColor: "#1677ff" }}>{firstLetter}</Avatar>
        <span className="hidden max-w-40 truncate md:inline">{displayName}</span>
        <DownOutlined className="!hidden text-xs md:!inline-flex" />
      </button>
    </Dropdown>
  );
}
