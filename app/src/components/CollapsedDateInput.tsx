"use client";

import { Calendar, ChevronDown } from "lucide-react";
import { useTranslations, useFormatter } from "next-intl";
import type { DateRange } from "react-day-picker";

import { toIsoDate } from "@/lib/availability/ranges";
import { formatCalendarDate } from "@/lib/date";
import { nightsBetween } from "@/lib/pricing";

type CollapsedDateInputProps = Readonly<{
  range: DateRange | undefined;
  onExpand: () => void;
  invalid?: boolean;
}>;

export default function CollapsedDateInput({
  range,
  onExpand,
  invalid,
}: CollapsedDateInputProps) {
  const t = useTranslations("pricing");
  const format = useFormatter();

  function formatDate(date: Date): string {
    return formatCalendarDate(format, date);
  }

  const filled = Boolean(range?.from && range?.to);
  const nights = filled
    ? nightsBetween(toIsoDate(range!.from!), toIsoDate(range!.to!))
    : 0;

  return (
    <button
      type="button"
      onClick={onExpand}
      className={`group flex w-full items-center gap-3 rounded-xl border bg-white px-4 py-3 text-left transition focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-1 focus:outline-none ${
        invalid
          ? "border-rose-300"
          : "border-[var(--surface-strong)] hover:border-[var(--brand)]/40"
      }`}
    >
      <Calendar
        className="h-5 w-5 shrink-0 text-[var(--muted)] transition group-hover:text-[var(--brand)]"
        aria-hidden="true"
      />
      <span className="flex-1 text-sm">
        {filled ? (
          <span className="text-[var(--foreground)]">
            {formatDate(range!.from!)} – {formatDate(range!.to!)}
            <span className="text-[var(--muted)]">
              {" "}
              · {t("nightsCount", { count: nights })}
            </span>
          </span>
        ) : (
          <span className="text-[var(--muted)]">
            {t("selectDatesPlaceholder")}
          </span>
        )}
      </span>
      <ChevronDown
        className="h-4 w-4 shrink-0 text-[var(--muted)]"
        aria-hidden="true"
      />
    </button>
  );
}
