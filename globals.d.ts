declare module "*.css";
declare module "swiper/css" {}
declare module "swiper/css/pagination" {}
declare module "swiper/css/autoplay" {}
declare module "swiper/css/effect-fade" {}
declare module "swiper/css/navigation" {}

type LayoutProps<T = string> = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};