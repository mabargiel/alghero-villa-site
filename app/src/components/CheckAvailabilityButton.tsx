"use client";

import { useTranslations } from "next-intl";
import { usePricingModal } from "./PricingModalProvider";

export default function CheckAvailabilityButton({
  className,
}: Readonly<{ className?: string }>) {
  const { openModal } = usePricingModal();
  const t = useTranslations("pricing");

  return (
    <button type="button" className={className} onClick={openModal}>
      {t("checkAvailability")}
    </button>
  );
}
