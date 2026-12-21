"use client";

import type { DateRange } from "react-day-picker";
import { useTranslations } from "next-intl";

import {
  fromIsoDate,
  isNightAvailable,
  toIsoDate,
  type BusyRange,
} from "@/lib/availability/ranges";
import { addDaysIso, nightsBetween, resolveNight } from "@/lib/pricing";
import type { PricingConfig } from "@/lib/sanity/queries";
import DateRangePicker from "./DateRangePicker";

export function stayNights(range: DateRange | undefined): number {
  if (!range?.from || !range?.to) return 0;
  return nightsBetween(toIsoDate(range.from), toIsoDate(range.to));
}

export function isBelowMinNights(
  range: DateRange | undefined,
  minNights: number,
): boolean {
  const nights = stayNights(range);
  return nights > 0 && nights < minNights;
}

function allNightsAvailable(
  from: string,
  to: string,
  config: PricingConfig,
  busy: BusyRange[],
  today: string,
): boolean {
  for (let date = from; date < to; date = addDaysIso(date, 1)) {
    if (!isNightAvailable(date, config, busy, today)) return false;
  }
  return true;
}

/**
 * A day is selectable as an arrival when its night is free. While the guest picks
 * the second end of a range, a day is also selectable when every night between it
 * and the first pick is free — so a departure may fall on the first night of
 * another stay (turnover day), or on a day that has no price itself.
 */
export function buildDisabledMatcher(
  config: PricingConfig,
  busy: BusyRange[],
  range: DateRange | undefined,
) {
  const today = toIsoDate(new Date());
  const pendingFrom = range?.from && !range.to ? toIsoDate(range.from) : null;

  return (date: Date) => {
    const day = toIsoDate(date);
    if (day < today) return true;
    if (isNightAvailable(day, config, busy, today)) return false;
    if (!pendingFrom || day <= pendingFrom) return true;
    return !allNightsAvailable(pendingFrom, day, config, busy, today);
  };
}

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
  const today = toIsoDate(new Date());
  const { minNights } = config.settings;

  const startMonth = (() => {
    if (range?.from) {
      return new Date(range.from.getFullYear(), range.from.getMonth());
    }
    const firstFuture = config.periods
      .filter((period) => period.endDate >= today)
      .map((period) => (period.startDate < today ? today : period.startDate))
      .sort()[0];
    const start = firstFuture ? fromIsoDate(firstFuture) : new Date();
    return new Date(start.getFullYear(), start.getMonth());
  })();

  const isPromotionNight = (date: Date) =>
    Boolean(resolveNight(toIsoDate(date), config.periods)?.originalPrice);
  const hasPromotions = config.periods.some((period) => period.isPromotion);

  const minNightsWarning = isBelowMinNights(range, minNights);
  const rangeComplete = Boolean(range?.from && range?.to);
  const canConfirm = rangeComplete && !minNightsWarning;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-surface-strong min-h-0 flex-1 overflow-y-auto rounded-2xl border bg-white/60 p-3 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)] sm:p-5">
        <DateRangePicker
          range={range}
          onRangeChange={onRangeChange}
          disabled={buildDisabledMatcher(config, busy, range)}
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
            className="rounded-xl bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_var(--shadow-brand)] transition hover:-translate-y-0.5 hover:bg-[var(--brand-hover)] hover:shadow-[0_12px_32px_-8px_var(--shadow-brand-strong)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {t("confirmDates")}
          </button>
        </div>
      )}
    </div>
  );
}
