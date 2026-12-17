import '@ant-design/v5-patch-for-react-19';

import type { Metadata } from "next";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

import { MyDetailsComponent, type MyDetailsData } from "@/components/ui/admin_pages/my_details/my_details_component";
import { getUserFullNameAndSexAndPhoneNumber } from "@/lib/_data_access/users";

const sexInArabic: Record<string, string> = {
    male: 'ذكر',
    female: 'انثى',
};

export const metadata: Metadata = {
    title: "بياناتي",
    description: "بيانات حساب المستخدم",
};

export default async function UserDetailsPage() {
    const session = await auth();
    if (!session) {
        redirect('/');
    }

    const userData = await getUserFullNameAndSexAndPhoneNumber();

    const details: MyDetailsData | null = userData ? {
        fullName: userData.full_name,
        accountName: session.user?.name ?? '',
        email: session.user?.email ?? '',
        phoneNumber: userData.phone_number,
        sex: sexInArabic[userData.sex] ?? userData.sex,
    } : null;

    return (
        <main className='min-h-screen p-6 md:p-10'>
            <MyDetailsComponent details={details} />
        </main>
    );
}
