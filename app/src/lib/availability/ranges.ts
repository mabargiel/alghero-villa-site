import { addDaysIso, nightsBetween, resolveNight } from "@/lib/pricing";
import type { PricingConfig } from "@/lib/sanity/queries";

/** Busy nights from `from` (inclusive) to `to` (exclusive), as villa-local ISO dates. */
export type BusyRange = { from: string; to: string };

export type Availability = {
  busy: BusyRange[];
  updatedAt: string;
};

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

export function isNightBusy(date: string, busy: BusyRange[]): boolean {
  return busy.some((range) => range.from <= date && date < range.to);
}

export function isNightAvailable(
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
  for (let i = 0; i < nights; i++) {
    if (!isNightAvailable(addDaysIso(arrival, i), config, busy, today)) {
      return "unavailable";
    }
  }
  return null;
}
