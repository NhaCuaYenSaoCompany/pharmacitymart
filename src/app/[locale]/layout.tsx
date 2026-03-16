import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Montserrat } from "next/font/google";
import { notFound } from "next/navigation";
import { AuthProvider } from "~/contexts/AuthContext";
import { CartProvider } from "~/contexts/CartContext";
import { routing } from "~/i18n/routing";
import "../globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://pharmacitymart.com";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Pharmacy Mart - Your Trusted Online Pharmacy",
    template: "%s | Pharmacy Mart",
  },
  description:
    "Pharmacy Mart is your trusted online pharmacy for quality healthcare products, medicines, and wellness supplies. Fast delivery, secure payment, and expert consultation available.",
  keywords: [
    "pharmacy",
    "online pharmacy",
    "medicine",
    "healthcare",
    "wellness",
    "medical supplies",
    "prescription",
    "health products",
  ],
  authors: [{ name: "Pharmacy Mart" }],
  creator: "Pharmacy Mart",
  publisher: "Pharmacy Mart",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/images/logo.png",
  },
  verification: {
    google: "qs262HvO80iXvjALgap7RO75NMPCpiIMQjgK0O9kya4",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE_URL,
    siteName: "Pharmacy Mart",
    title: "Pharmacy Mart - Your Trusted Online Pharmacy",
    description:
      "Quality healthcare products, medicines, and wellness supplies with fast delivery and expert consultation.",
    images: [
      {
        url: "/images/logo.png",
        width: 1200,
        height: 630,
        alt: "Pharmacy Mart Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pharmacy Mart - Your Trusted Online Pharmacy",
    description:
      "Quality healthcare products, medicines, and wellness supplies with fast delivery and expert consultation.",
    images: ["/images/logo.png"],
    creator: "@pharmacymart",
  },
  alternates: {
    canonical: BASE_URL,
    languages: {
      en: `${BASE_URL}/en`,
      id: `${BASE_URL}/id`,
      ms: `${BASE_URL}/ms`,
    },
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  // Ensure that the incoming `locale` is valid
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = (await import(`../../../messages/${locale}.json`)).default;

  return (
    <html lang={locale}>
      <head>
        {/* Google Analytics */}
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-1T1G7HW1HE"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-1T1G7HW1HE');
            `,
          }}
        />
        {/* Google Tag Manager */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-K58J8JG5');`,
          }}
        />
        <meta
          name="google-site-verification"
          content="qs262HvO80iXvjALgap7RO75NMPCpiIMQjgK0O9kya4"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Pharmacy Mart",
              url: BASE_URL,
              logo: `${BASE_URL}/images/logo.png`,
              description:
                "Your trusted online pharmacy for quality healthcare products, medicines, and wellness supplies.",
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "Customer Service",
                availableLanguage: ["English", "Indonesian", "Malay"],
              },
              sameAs: [
                "https://www.facebook.com/pharmacymart",
                "https://www.instagram.com/pharmacymart",
                "https://twitter.com/pharmacymart",
              ],
            }),
          }}
        />
      </head>
      <body className={`${montserrat.variable} antialiased`}>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-K58J8JG5"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <NextIntlClientProvider messages={messages} locale={locale}>
          <AuthProvider>
            <CartProvider>{children}</CartProvider>
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
