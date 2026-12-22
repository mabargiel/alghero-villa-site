import type { useFormatter } from "next-intl";

/**
 * react-day-picker and the pricing config build `Date` objects at *local*
 * midnight (e.g. Aug 20 00:00 in the browser's zone). next-intl's formatter is
 * pinned to the app/server time zone (UTC in production) when none is
 * configured, so formatting those dates shifts the displayed day back by one
 * for any user east of UTC (Aug 20 00:00 CEST → Aug 19 22:00 UTC → "19 sie").
 *
 * Formatting in the browser's own time zone keeps the displayed day identical
 * to the one the user picked, regardless of where they are.
 */
export function formatCalendarDate(
  format: ReturnType<typeof useFormatter>,
  date: Date,
): string {
  return format.dateTime(date, {
    day: "numeric",
    month: "short",
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
}

/** Reads a "YYYY-MM-DD" string as that calendar day at UTC midnight. */
function isoToUtcDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/** "3 July 2027" in the given locale, for an ISO calendar date. */
export function formatLongIsoDate(iso: string, locale: string): string {
  return isoToUtcDate(iso).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "3 Jul–10 Jul 2027", used in the owner email subject. */
export function formatShortIsoRange(arrival: string, departure: string) {
  const format = (iso: string, withYear: boolean) =>
    isoToUtcDate(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      ...(withYear ? { year: "numeric" } : {}),
      timeZone: "UTC",
    });
  return `${format(arrival, false)}–${format(departure, true)}`;
}
