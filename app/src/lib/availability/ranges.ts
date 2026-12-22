import { addDaysIso, nightsBetween, resolveNight } from "@/lib/pricing";
import type { PricingConfig } from "@/lib/sanity/queries";

/** Busy nights from `from` (inclusive) to `to` (exclusive), as villa-local ISO dates. */
export type BusyRange = { from: string; to: string };

/** Dates in the feed, the CMS and the forms are calendar days at the villa. */
const VILLA_TIME_ZONE = "Europe/Rome";

/** Formats an instant as the villa's local calendar day, "YYYY-MM-DD". */
export function villaDate(instant: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: VILLA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instant);
}

/** Today at the villa, so the browser and the server agree near midnight. */
export function villaToday(): string {
  return villaDate(new Date());
}

/** Calendar `Date`s are local midnight; read them back as the same calendar day. */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function fromIsoDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function mergeRanges(ranges: BusyRange[]): BusyRange[] {
  const sorted = ranges
    .filter((range) => range.from < range.to)
    .sort((a, b) => a.from.localeCompare(b.from));
  const merged: BusyRange[] = [];
  for (const range of sorted) {
    const last = merged.at(-1);
    if (last && range.from <= last.to) {
      if (range.to > last.to) last.to = range.to;
    } else {
      merged.push({ ...range });
    }
  }
  return merged;
}

/** CMS blocks name their last blocked night; convert to an exclusive end. */
export function blocksToRanges(blocks: PricingConfig["blocks"]): BusyRange[] {
  return blocks
    .filter((block) => block.startDate && block.endDate)
    .map((block) => ({
      from: block.startDate,
      to: addDaysIso(block.endDate, 1),
    }));
}

function isNightBusy(date: string, busy: BusyRange[]): boolean {
  return busy.some((range) => range.from <= date && date < range.to);
}

function isNightAvailable(
  date: string,
  config: PricingConfig,
  busy: BusyRange[],
  today: string,
): boolean {
  return (
    date >= today &&
    !isNightBusy(date, busy) &&
    resolveNight(date, config.periods) !== null
  );
}

export type StayProblem = "order" | "minNights" | "unavailable";

/** Whether every night of [from, to) is in the future, free and priced. */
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

/** Checks every night of [arrival, departure); the departure day itself may be busy. */
export function findStayProblem(
  arrival: string,
  departure: string,
  config: PricingConfig,
  busy: BusyRange[],
  today: string,
): StayProblem | null {
  const nights = nightsBetween(arrival, departure);
  if (nights < 1) return "order";
  if (nights < config.settings.minNights) return "minNights";
  if (!allNightsAvailable(arrival, departure, config, busy, today)) {
    return "unavailable";
  }
  return null;
}

/**
 * Builds the calendar's `disabled` matcher. A day is selectable as an arrival
 * when its night is free. While the guest picks the second end of a range, a
 * day is also selectable when every night between it and the first pick is
 * free, so a departure may fall on the first night of another stay (turnover
 * day) or on a day that has no price itself.
 */
export function buildDisabledMatcher(
  config: PricingConfig,
  busy: BusyRange[],
  range: { from?: Date; to?: Date } | undefined,
  today: string = villaToday(),
) {
  const pendingFrom = range?.from && !range.to ? toIsoDate(range.from) : null;

  return (date: Date) => {
    const day = toIsoDate(date);
    if (day < today) return true;
    if (isNightAvailable(day, config, busy, today)) return false;
    if (!pendingFrom || day <= pendingFrom) return true;
    return !allNightsAvailable(pendingFrom, day, config, busy, today);
  };
}
