import '@ant-design/v5-patch-for-react-19';

import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "antd";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

import LoadError from "@/components/ui/user_pages/load_error";
import UserHome from "@/components/ui/user_pages/user_home";
import { getCurrentUserReservations } from "@/lib/_data_access/reservations";
import { getUserFullNameAndSexAndPhoneNumber } from "@/lib/_data_access/users";

export const metadata: Metadata = {
    title: "حسابي",
    description: "الصفحة الرئيسية لحساب المستخدم",
};

export default async function UserPage() {
    const session = await auth();
    if (!session) {
        redirect('/');
    }

    const [userData, reservations] = await Promise.all([
        getUserFullNameAndSexAndPhoneNumber(),
        getCurrentUserReservations(),
    ]);
    const displayName = userData?.full_name ?? session.user?.name;

    return (
        <main className='min-h-screen p-6 md:p-10'>
            <div className='flex flex-wrap items-center justify-between gap-4'>
                <h1 className='text-3xl font-bold md:text-5xl'>
                    {displayName ? `مرحباً، ${displayName}` : 'مرحباً'}
                </h1>
                <Link href="/reservation">
                    <Button type="primary" size="large">حجز جديد</Button>
                </Link>
            </div>

            {reservations ? (
                <UserHome reservations={reservations} />
            ) : (
                <LoadError title="تعذر تحميل حجوزاتك" />
            )}
        </main>
    );
}
