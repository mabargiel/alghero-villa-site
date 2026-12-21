"use client";

import { Check } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { fromIsoDate } from "@/lib/availability/ranges";
import { formatCalendarDate } from "@/lib/date";
import { formatPrice as formatPriceIntl } from "@/lib/format";
import type { StayPrice } from "@/lib/pricing";
import type { BookingSettings } from "@/lib/sanity/queries";

type PriceSummaryProps = Readonly<{
  stay: StayPrice;
  arrival: string;
  departure: string;
  guests: number;
  settings: BookingSettings;
}>;

export default function PriceSummary({
  stay,
  arrival,
  departure,
  guests,
  settings,
}: PriceSummaryProps) {
  const t = useTranslations("pricing");
  const locale = useLocale();
  const format = useFormatter();

  const formatDate = (iso: string) =>
    formatCalendarDate(format, fromIsoDate(iso));
  const formatPrice = (amount: number) => formatPriceIntl(locale, amount);

  return (
    <div className="flex flex-col gap-4">
      <div className="border-surface-strong rounded-xl border bg-white p-5">
        <p className="text-sm text-[var(--muted)]">
          <span className="font-medium text-[var(--foreground)]">
            {formatDate(arrival)} – {formatDate(departure)}
          </span>
          <span> · {t("nightsCount", { count: stay.nights })}</span>
          <span> · {t("guestsCount", { count: guests })}</span>
        </p>

        {stay.hasPromotion && (
          <div className="border-surface-strong/60 mt-4 space-y-3 border-t pt-4">
            {stay.segments.map((segment) => (
              <div
                key={segment.startDate}
                className="flex items-start justify-between gap-4 text-sm"
              >
                <div className="flex-1">
                  <span className="text-[var(--foreground)]">
                    {formatDate(segment.startDate)} –{" "}
                    {formatDate(segment.endDate)}
                  </span>
                  <span className="ml-2 text-[var(--muted)]">
                    {t("nightsCount", { count: segment.nights })}
                  </span>
                  {segment.isPromotion && (
                    <span className="ml-2 inline-flex items-center rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">
                      {t("promotion")}
                    </span>
                  )}
                </div>
                <div className="text-right whitespace-nowrap">
                  {segment.originalTotal !== undefined && (
                    <span className="mr-2 text-[var(--muted)] line-through">
                      {formatPrice(segment.originalTotal)} €
                    </span>
                  )}
                  <span className="font-semibold text-[var(--foreground)]">
                    {formatPrice(segment.total)} €
                  </span>
                </div>
              </div>
            ))}
            <div className="flex items-start justify-between gap-4 text-sm">
              <span className="text-[var(--foreground)]">
                {t("cleaningLine")}
              </span>
              <span className="font-semibold whitespace-nowrap text-[var(--foreground)]">
                {formatPrice(stay.cleaningFee)} €
              </span>
            </div>
          </div>
        )}

        <div className="border-surface-strong/60 mt-4 border-t pt-4">
          <p className="text-base font-bold text-[var(--foreground)]">
            {t("totalLine", {
              count: stay.nights,
              total: formatPrice(stay.total),
            })}
          </p>
          <p className="mt-1 flex items-center gap-2 text-sm text-emerald-700">
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t("everythingIncluded")}
          </p>
        </div>

        <p className="mt-3 text-sm text-[var(--muted)]">
          {t("checkTimes", {
            from: settings.checkInFrom,
            until: settings.checkInUntil,
            checkout: settings.checkOutBy,
          })}
        </p>
      </div>

      <div className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-5">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-sm text-[var(--foreground)]">
            {t("depositLabel")}
          </span>
          <span className="text-base font-semibold whitespace-nowrap text-[var(--foreground)]">
            {formatPrice(settings.depositAmount)} €
          </span>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">
          {t("touristTax")}
        </p>
        <Link
          href="/house-rules#booking-terms"
          target="_blank"
          className="mt-2 inline-block text-xs font-medium text-[var(--accent-sky)] underline underline-offset-2"
        >
          {t("bookingTermsLink")}
        </Link>
      </div>
    </div>
  );
}
