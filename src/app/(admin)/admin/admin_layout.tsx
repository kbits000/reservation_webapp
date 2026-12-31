"use client";
import React, { useEffect, useState } from "react";
import { Button, Layout, Space  } from "antd";

import {
    MenuFoldOutlined,
    MenuUnfoldOutlined
} from "@ant-design/icons";
import Logo from "@/components/logo/logo";

const { Header, Content, Sider } = Layout;
import AdminSidebar from "@/app/(admin)/admin/admin_sidebar";
import AccountMenu from "@/components/header/account_menu";
import NotificationsBell from "@/components/header/notifications_bell";
import { useSession } from "next-auth/react";
import FooterCustomized from "@/components/footer_customized";

export default function AdminLayout({ children }: { children?: React.ReactNode }) {
    const { data: session } = useSession();
    const [collapsed, setCollapsed] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    // // Track screen width and update isMobile state
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) {
                setIsMobile(true);
                setCollapsed(true);
            } else {
                setIsMobile(false);
                setCollapsed(false);

            }
        };

        // Initial check
        handleResize();

        // Listen for resize events
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // useEffect(() => {
    //     if (typeof window !== "undefined") {
    //         const path = window.location.pathname;
    //         if (path.includes("/admin/reservations")) setSelectedKey("reservations");
    //         else if (path.includes("/admin/customers")) setSelectedKey("customers");
    //         else if (path.includes("/admin/users")) setSelectedKey("users");
    //         else setSelectedKey("home");
    //     }
    // }, []);

    // useEffect(() => {
    //
    //     if (pathname.includes("/admin/reservations")) setSelectedKey("reservations");
    //     else if (pathname.includes("/admin/customers")) setSelectedKey("customers");
    //     else if (pathname.includes("/admin/users")) setSelectedKey("users");
    //     else setSelectedKey("home");
    // }, [pathname]);
    // Redirect unauthorized users (move logic inside the component)
    // if (typeof window !== "undefined") {
    //     const role = "admin"; // TODO: Replace with actual authentication check
    //     if (role !== "admin") return redirect("/");
    // }

    // const items: MenuProps['items'] = [
    //     { key: "home", icon: <HomeOutlined />, label: <Link href="/admin">الرئيسية</Link> },
    //     { key: "reservations", icon: <CalendarOutlined />, label: <Link href="/admin/reservations">الحجوزات</Link> },
    //     { key: "customers", icon: <UserOutlined />, label: <Link href="/admin">العملاء</Link> },
    //     { key: "users", icon: <UserOutlined />, label: <Link href="/admin">المستخدمين</Link> },
    //     {  type: "divider" },
    //     { key: "sign out", icon: <PoweroffOutlined />, label: <Link href="/api/auth/signout">تسحيل الخروج</Link>, danger: true },
    // ];

    return (
        <Layout style={{ minHeight: "100vh" }}>
            <Sider
                collapsible
                collapsed={collapsed}
                breakpoint="md"
                collapsedWidth="0"
                trigger={null}
                className="pt-2.5"
                style={{
                    background: "white",
                }}
            >
                <Space>
                    <Logo />
                </Space>
                <AdminSidebar />
            </Sider>
            <Layout>
                <Header
                    style={{
                        padding: "0 16px",
                        background: "white",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                    }}
                >
                    {isMobile && (
                        <Button
                            type="text"
                            icon={collapsed ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
                            onClick={() => setCollapsed(!collapsed)}
                            style={{
                                fontSize: "16px",
                                width: 64,
                                height: 64,
                            }}
                        />
                    )}
                    {session?.user && (
                        <div style={{ marginInlineStart: "auto", display: "flex", alignItems: "center", gap: "16px" }}>
                            <NotificationsBell />
                            <AccountMenu
                                name={session.user.name ?? ''}
                                email={session.user.email ?? ''}
                                userRole="admin"
                            />
                        </div>
                    )}
                </Header>
                <Content style={{ margin: "24px 16px 0" }}>
                    {children}
                </Content>
                <FooterCustomized />
            </Layout>
        </Layout>
    );
}
