"use client";

import Link from "next/link";
import { useState } from "react";
import { MenuOutlined } from "@ant-design/icons";
import { CloseOutlined } from "@ant-design/icons";
import Logo from "@/components/logo/logo";
import AccountMenu from "@/components/header/account_menu";
import NotificationsBell from "@/components/header/notifications_bell";


const navNameLinks = [
  {
    navName: "الرئيسية",
    page_url: "/",
  },
  {
    navName: "الدورات والورش",
    page_url: "/courses",
  },
  {
    navName: "حجز",
    page_url: "/reservation",
  },
  {
    navName: "من نحن",
    page_url: "/#",
  },
];






export default function NavbarSignedIn({ name, email, userRole }: { name: string; email: string; userRole: string; }) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleNavbar = () => {
    setIsOpen(!isOpen);
  };

  // const userImage = user?.image;  // TODO this image is actually a link from provider. However, it should be saved in the database and passed here.
  // console.log(userImage);

  return (
    <>
    <Logo />
      <nav className="flex items-center gap-3 px-2 md:mx-auto md:w-1/2 md:justify-between">


        <div className="flex flex-col md:flex-row md:items-center md:justify-between md:gap-4">
          <div className="hidden md:flex md:flex-wrap md:flex-row md:justify-between md:gap-4">
            {navNameLinks.map((navItem) => (
              <Link href={navItem.page_url} key={navItem.navName}>
                {navItem.navName}
              </Link>
            ))}
          </div>
        </div>


        <NotificationsBell />
        <AccountMenu name={name} email={email} userRole={userRole} />

        <div className="md:hidden">
          <button onClick={toggleNavbar}>
            {" "}
            {isOpen ? <CloseOutlined /> : <MenuOutlined />}
          </button>
        </div>
      </nav>

      {isOpen && (
        <div className="flex basis-full flex-col items-center md:hidden">
          {navNameLinks.map((navItem) => (
            <Link href={navItem.page_url} key={navItem.navName}>
              {navItem.navName}
            </Link>
          ))}
        </div>
      )}

    </>
  );
}