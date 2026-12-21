import type { BusyRange } from "./ranges";

const VILLA_TIME_ZONE = "Europe/Rome";

function unfold(text: string): string[] {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\n[ \t]/g, "")
    .split("\n");
}

function utcToVillaDate(value: string): string {
  const match = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/.exec(value);
  if (!match) return "";
  const [, y, mo, d, h, mi, s] = match.map(Number);
  const instant = new Date(Date.UTC(y, mo - 1, d, h, mi, s));
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: VILLA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instant);
}

/**
 * Reads DTSTART/DTEND as a villa-local calendar date. `VALUE=DATE` and
 * `TZID=Europe/Rome` values already are local, so their date part is used as is;
 * UTC values are converted first.
 */
function toVillaDate(line: string): string {
  const value = line.slice(line.indexOf(":") + 1).trim();
  if (value.endsWith("Z")) return utcToVillaDate(value);
  const match = /^(\d{4})(\d{2})(\d{2})/.exec(value);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : "";
}

/**
 * Extracts busy night ranges from an iCal feed. Only DTSTART, DTEND and STATUS are
 * read; every other property (guest names, phones, profiles…) is dropped here and
 * never leaves this function.
 */
export function parseBusyRanges(ics: string): BusyRange[] {
  const ranges: BusyRange[] = [];
  let event: { from: string; to: string; cancelled: boolean } | null = null;

  for (const line of unfold(ics)) {
    if (line === "BEGIN:VEVENT") {
      event = { from: "", to: "", cancelled: false };
    } else if (line === "END:VEVENT") {
      if (event && !event.cancelled && event.from && event.to) {
        ranges.push({ from: event.from, to: event.to });
      }
      event = null;
    } else if (event) {
      if (line.startsWith("DTSTART")) event.from = toVillaDate(line);
      else if (line.startsWith("DTEND")) event.to = toVillaDate(line);
      else if (line.startsWith("STATUS:"))
        event.cancelled = line.slice(7).trim() === "CANCELLED";
    }
  }
  return ranges;
}
