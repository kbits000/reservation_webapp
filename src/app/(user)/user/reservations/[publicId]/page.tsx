import '@ant-design/v5-patch-for-react-19';

import type { Metadata } from "next";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

import { ReservationDetailsComponent } from "@/components/ui/reservation_details/reservation_details_component";
import { getReservationDetailsServerAction } from "@/lib/actions/user_reservation_server_actions";

export const metadata: Metadata = {
    title: "تفاصيل الحجز",
    description: "تفاصيل طلب الحجز الخاص بالمستخدم",
};

export default async function UserReservationDetailsPage({ params }: { params: Promise<{ publicId: string }> }) {
    const session = await auth();
    if (!session) {
        redirect('/');
    }

    const { publicId } = await params;
    const details = await getReservationDetailsServerAction(publicId);

    return (
        <main className='min-h-screen p-6 md:p-10'>
            <ReservationDetailsComponent details={details} isAdmin={false} backHref="/user/reservations" />
        </main>
    );
}
