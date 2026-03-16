"use client";

import Image from "next/image";
import { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Container } from "~/components/container/container";
import { Divider } from "~/components/divider/divider";
import { CartIcon } from "~/components/cart-icon/cart-icon";
import { ToastContainer } from "~/components/toast/toast";
import { SidebarAction } from "~/layouts/default-layout/components/sidebar-action/sidebar-action";
import { LanguageSwitcher } from "~/components/language-switcher/language-switcher";
import { FloatingSocialButtons } from "~/components/floating-social/floating-social";
import { FloatingChatbot } from "~/components/floating-chatbot/floating-chatbot";
import { useAuth } from "~/contexts/AuthContext";
import { Link } from "~/i18n/navigation";

interface DefaultLayoutProps {
  children: ReactNode;
}

export function DefaultLayout({ children }: DefaultLayoutProps) {
  const t = useTranslations();
  const { user } = useAuth();
  return (
    <>
      <ToastContainer />
      <FloatingSocialButtons />
      <FloatingChatbot />
      <header>
        <Container>
          <div className="flex items-center justify-between px-4 py-6">
            <nav>
              <SidebarAction />
            </nav>
            <picture>
              <Image
                src={"/images/logo.png"}
                alt="logo"
                width={221}
                height={33}
                className="w-[200px]"
              />
            </picture>
            <div className="flex items-center gap-3 sm:gap-4">
              <Link
                href={user ? "/account" : "/auth/login?redirect=/account"}
                className="inline-flex items-center px-3 py-2 sm:px-4 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm font-semibold text-gray-800 hover:border-primary hover:text-primary transition-colors"
              >
                {t("navigation.account")}
              </Link>
              <LanguageSwitcher />
              <CartIcon />
            </div>
          </div>
        </Container>
      </header>
      <main className="min-h-screen">{children}</main>
      <Divider className="my-4" />
      <footer className="pb-4">
        <Container>
          <p className="text-[14px]">
            {t('footer.copyright')}
            <br />
            {t('footer.disclaimer')}
          </p>
        </Container>
      </footer>
    </>
  );
}
