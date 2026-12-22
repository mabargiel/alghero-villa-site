"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { PRIMARY_BUTTON_CLASS } from "@/components/formStyles";

/** Shown after the booking request was sent. */
export default function SentStage({
  onClose,
}: Readonly<{ onClose: () => void }>) {
  const t = useTranslations("pricing");
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
        <Check className="h-8 w-8 text-emerald-600" aria-hidden="true" />
      </div>
      <h3 className="text-xl font-bold text-[var(--foreground)]">
        {t("thankYouTitle")}
      </h3>
      <p className="text-sm text-[var(--muted)]">{t("thankYouBody")}</p>
      <button type="button" onClick={onClose} className={PRIMARY_BUTTON_CLASS}>
        {t("thankYouClose")}
      </button>
    </div>
  );
}
