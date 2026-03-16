import { ReactNode } from "react";
import { DefaultLayout } from "~/layouts/default-layout/default-layout";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return <DefaultLayout>{children}</DefaultLayout>;
}
