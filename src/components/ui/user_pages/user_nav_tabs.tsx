'use client'

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const userNavLinks = [
    { label: 'الرئيسية', page_url: '/user' },
    { label: 'حجوزاتي', page_url: '/user/reservations' },
    { label: 'بياناتي', page_url: '/user/my_details' },
];

export default function UserNavTabs() {
    const pathname = usePathname();

    return (
        <nav aria-label="صفحات الحساب" className='flex gap-2 border-b px-6 pt-2 md:px-10'>
            {userNavLinks.map((navLink) => {
                const isActive = pathname === navLink.page_url;

                return (
                    <Link
                        key={navLink.page_url}
                        href={navLink.page_url}
                        aria-current={isActive ? 'page' : undefined}
                        className={`-mb-px border-b-2 px-3 py-3 ${isActive ? 'border-blue-600 font-bold text-blue-600' : 'border-transparent hover:text-blue-600'}`}
                    >
                        {navLink.label}
                    </Link>
                );
            })}
        </nav>
    );
}
