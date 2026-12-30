import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import ConsentProvider from "@/components/ConsentProvider";
import CookieBanner from "@/components/CookieBanner";
import PricingModalProvider from "@/components/PricingModalProvider";
import SiteFooter from "@/components/SiteFooter";
import TopNav from "@/components/TopNav";
import MetaPageView from "@/components/MetaPageView";
import TrackingPixels from "@/components/TrackingPixels";
import { getPricingConfig } from "@/lib/sanity/queries";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    icons: {
      icon: [
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      ],
      apple: "/apple-touch-icon.png",
    },
    manifest: "/site.webmanifest",
    title: {
      default: t("title"),
      template: `%s | Villa Monte Calvia`,
    },
    description: t("description"),
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? "https://montecalvia.com",
    ),
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
      locale: t("ogLocale"),
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "Villa Monte Calvia",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: ["/og-image.png"],
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  const [messages, pricingConfig] = await Promise.all([
    getMessages(),
    getPricingConfig(),
  ]);

  return (
    <NextIntlClientProvider messages={messages}>
      <ConsentProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: String.raw`(function(){if(window.location.pathname==='/'||window.location.pathname.match(/^\/[a-z]{2}\/?$/)){document.documentElement.classList.add('is-home')}})()`,
          }}
        />
        <PricingModalProvider config={pricingConfig}>
          <TopNav />
          {children}
          <SiteFooter />
          <CookieBanner />
          <TrackingPixels />
          <MetaPageView />
        </PricingModalProvider>
      </ConsentProvider>
    </NextIntlClientProvider>
  );
}
