import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getUserRoleByEmail } from "@/lib/_data_access/users";

export async function GET() {
    const session = await auth();
    if (!session) {
        redirect("/login");
    }

    const userRole = await getUserRoleByEmail(session.user?.email);

    if (userRole === "admin") {
        redirect("/admin");
    }
    if (userRole === "user") {
        redirect("/user");
    }
    redirect("/");
}
