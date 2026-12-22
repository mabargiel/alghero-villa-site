import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import LegalPageLayout from "@/components/LegalPageLayout";
import { formatPrice } from "@/lib/format";
import {
  DEFAULT_BOOKING_SETTINGS,
  getPricingConfig,
} from "@/lib/sanity/queries";

type Props = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "houseRules" });

  return {
    title: t("title"),
    description: t("metaDescription"),
  };
}

export default async function HouseRulesPage({ params }: Props) {
  const { locale } = await params;
  const [t, config] = await Promise.all([
    getTranslations("houseRules"),
    getPricingConfig(),
  ]);
  const deposit = formatPrice(
    locale,
    (config?.settings ?? DEFAULT_BOOKING_SETTINGS).depositAmount,
  );

  return (
    <LegalPageLayout
      eyebrow={t("eyebrow")}
      title={t("title")}
      lastUpdated={t("lastUpdated")}
      sections={[
        { title: t("reservationTitle"), body: t("reservationBody") },
        { title: t("checkInOutTitle"), body: t("checkInOutBody") },
        { title: t("rentalScopeTitle"), body: t("rentalScopeBody") },
        {
          id: "booking-terms",
          title: t("bookingTermsTitle"),
          body: t("bookingTermsBody", { deposit }),
        },
        { title: t("guestObligationsTitle"), body: t("guestObligationsBody") },
        { title: t("finalProvisionsTitle"), body: t("finalProvisionsBody") },
      ]}
    />
  );
}
