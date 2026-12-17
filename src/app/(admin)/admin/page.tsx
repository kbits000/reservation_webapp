import '@ant-design/v5-patch-for-react-19';

import { requireAdmin } from "@/lib/_data_access/require_admin";
import AdminLayout from "@/app/(admin)/admin/admin_layout";

export default async function AdminPage() {
    await requireAdmin();

    return (
        <AdminLayout>
            <h1>Admin layout</h1>
        </AdminLayout>
    )
}
