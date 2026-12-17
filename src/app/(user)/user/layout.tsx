import UserNavTabs from "@/components/ui/user_pages/user_nav_tabs";

export default function UserAccountLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <>
            <UserNavTabs />
            {children}
        </>
    );
}
