import '@ant-design/v5-patch-for-react-19';

import type {Metadata} from "next";
import {auth} from "@/auth";
import {redirect} from "next/navigation";
import {getUserRoleByEmail} from "@/lib/_data_access/users";
import AdminLayout from "@/app/(admin)/admin/admin_layout";
import {ReservationDetailsComponent} from "@/components/ui/reservation_details/reservation_details_component";
import {getReservationDetailsServerAction} from "@/lib/actions/user_reservation_server_actions";

export const metadata: Metadata = {
    title: "تفاصيل طلب الحجز",
    description: "تفاصيل طلب الحجز",
};

export default async function AdminReservationRequestDetailsPage({params,}: { params: Promise<{ publicId: string }> }) {
    const session = await auth();
    if (!session) {
        redirect("/");
    }

    const userRole = await getUserRoleByEmail(session.user?.email);

    if (userRole !== "admin") {
        return redirect("/");
    }

    const { publicId } = await params;
    const details = await getReservationDetailsServerAction(publicId);

    return (
        <AdminLayout>
            <ReservationDetailsComponent details={details} isAdmin={true} backHref="/admin/reservations" />
        </AdminLayout>
    );
}
