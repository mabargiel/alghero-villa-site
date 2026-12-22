"use client";

import type { DateRange } from "react-day-picker";
import { useTranslations } from "next-intl";

import {
  buildDisabledMatcher,
  findStayProblem,
  fromIsoDate,
  toIsoDate,
  villaToday,
  type BusyRange,
} from "@/lib/availability/ranges";
import { resolveNight } from "@/lib/pricing";
import type { PricingConfig } from "@/lib/sanity/queries";
import DateRangePicker from "./DateRangePicker";
import { PRIMARY_BUTTON_CLASS } from "./formStyles";

type AvailabilityCalendarProps = Readonly<{
  config: PricingConfig;
  busy: BusyRange[];
  range: DateRange | undefined;
  onRangeChange: (range: DateRange | undefined) => void;
  onConfirm?: () => void;
}>;

export default function AvailabilityCalendar({
  config,
  busy,
  range,
  onRangeChange,
  onConfirm,
}: AvailabilityCalendarProps) {
  const t = useTranslations("pricing");
  const today = villaToday();
  const { minNights } = config.settings;

  const startMonth = (() => {
    if (range?.from) {
      return new Date(range.from.getFullYear(), range.from.getMonth());
    }
    const firstFuture = config.periods
      .filter((period) => period.endDate >= today)
      .map((period) => (period.startDate < today ? today : period.startDate))
      .sort((a, b) => a.localeCompare(b))[0];
    const start = firstFuture ? fromIsoDate(firstFuture) : new Date();
    return new Date(start.getFullYear(), start.getMonth());
  })();

  const isPromotionNight = (date: Date) =>
    Boolean(resolveNight(toIsoDate(date), config.periods)?.originalPrice);
  const hasPromotions = config.periods.some((period) => period.isPromotion);

  const problem =
    range?.from && range?.to
      ? findStayProblem(
          toIsoDate(range.from),
          toIsoDate(range.to),
          config,
          busy,
          today,
        )
      : "missing";
  const minNightsWarning = problem === "minNights";
  const canConfirm = problem === null;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-surface-strong min-h-0 flex-1 overflow-y-auto rounded-2xl border bg-white/60 p-3 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)] sm:p-5">
        <DateRangePicker
          range={range}
          onRangeChange={onRangeChange}
          disabled={buildDisabledMatcher(config, busy, range, today)}
          modifiers={{ promotion: isPromotionNight }}
          modifiersClassNames={{ promotion: "pricing-day-promotion" }}
          numberOfMonths={2}
          defaultMonth={startMonth}
        />
      </div>

      <div className="border-surface-strong/60 mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 rounded-xl border bg-white/40 px-5 py-3.5">
        <span className="text-muted flex items-center gap-2 text-xs">
          <span className="inline-block h-3.5 w-3.5 rounded-full bg-[var(--brand)]" />
          <span className="tracking-wide">{t("available")}</span>
        </span>
        {hasPromotions && (
          <span className="text-muted flex items-center gap-2 text-xs">
            <span className="inline-block h-3.5 w-3.5 rounded-full bg-orange-400" />
            <span className="tracking-wide">{t("promotion")}</span>
          </span>
        )}
        <span className="text-muted text-xs tracking-wide">
          {t("minNightsInfo", { count: minNights })}
        </span>
      </div>

      {onConfirm && (
        <div className="mt-4 flex flex-col gap-2">
          {minNightsWarning && (
            <p className="text-center text-sm text-rose-700" role="alert">
              {t("minNightsWarning", { count: minNights })}
            </p>
          )}
          <button
            type="button"
            onClick={onConfirm}
            disabled={!canConfirm}
            className={PRIMARY_BUTTON_CLASS}
          >
            {t("confirmDates")}
          </button>
        </div>
      )}
    </div>
  );
}
