"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Divider } from "~/components/divider/divider";
import { Link } from "~/i18n/navigation";
import { useAuth } from "~/contexts/AuthContext";

export function SidebarAction() {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  const openSidebar = () => {
    setIsOpen(true);
  };

  const closeSidebar = () => {
    setIsOpen(false);
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      closeSidebar();
    }
  };

  return (
    <div>
      {/* Menu Button */}
      <button onClick={openSidebar} aria-label="Open menu">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={32}
          height={32}
          viewBox="0 0 16 16"
        >
          <path
            fill="none"
            stroke="#1570EF"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="m2.75 12.25h10.5m-10.5-4h10.5m-10.5-4h10.5"
          ></path>
        </svg>
      </button>

      {/* Sidebar Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40"
          onClick={handleOverlayClick}
        >
          <div className="h-screen w-[80%] bg-white p-4 transform transition-transform duration-300 ease-in-out">
            <div className="flex items-center justify-between">
              <picture>
                <Image
                  src={"/images/logo-2.png"}
                  alt="logo"
                  width={200}
                  height={34}
                  className="w-[200px] h-[34px]"
                />
              </picture>
              {/* Close Button */}
              <button onClick={closeSidebar} aria-label="Close menu">
                <picture>
                  <Image
                    src={"/images/times-icon.svg"}
                    alt="close"
                    width={16}
                    height={16}
                  />
                </picture>
              </button>
            </div>
            <Divider className="my-4" />

            <nav className="flex flex-col gap-4">
              <Link
                className="text-[18px] font-bold text-gray-600 hover:text-blue-600 transition-colors"
                href={"/"}
                onClick={closeSidebar}
              >
                {t("navigation.home")}
              </Link>

              <Divider />
              <Link
                className="text-[18px] font-bold text-gray-600 hover:text-blue-600 transition-colors"
                href="/product"
                onClick={closeSidebar}
              >
                {t("navigation.products")}
              </Link>
              <Divider />
              <Link
                className="text-[18px] font-bold text-gray-600 hover:text-blue-600 transition-colors"
                href={user ? "/account" : "/auth/login?redirect=/account"}
                onClick={closeSidebar}
              >
                {t("navigation.account")}
              </Link>
              <Divider />
              <Link
                className="text-[18px] font-bold text-gray-600 hover:text-blue-600 transition-colors"
                href={"#"}
                onClick={closeSidebar}
              >
                {t("navigation.contact")}
              </Link>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
