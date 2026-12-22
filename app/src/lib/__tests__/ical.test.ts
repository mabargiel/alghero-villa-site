import { describe, expect, it } from "vitest";
import { parseBusyRanges } from "@/lib/availability/ical";

// Shape of the real Hospitable export (guest details replaced).
const sample = [
  "BEGIN:VCALENDAR",
  "PRODID:https://api.hospitable.com/v1/properties/reservations.ics",
  "BEGIN:VEVENT",
  "UID:abc@reservations.hospitable.com",
  "SUMMARY:Jane Guest (HMXXXXXXXX)",
  "DESCRIPTION:Name: Jane Guest\\nPhone: 15550001111\\nProfile: https://www.airbn",
  " b.com/users/show/1\\n\\nAdults: 10\\nChildren: 0",
  "DTSTART;TZID=Europe/Rome:20270627T160000",
  "DTEND;TZID=Europe/Rome:20270706T100000",
  "END:VEVENT",
  "END:VCALENDAR",
].join("\r\n");

describe("parseBusyRanges", () => {
  it("turns a timed reservation into busy nights up to the departure day", () => {
    expect(parseBusyRanges(sample)).toEqual([
      { from: "2027-06-27", to: "2027-07-06" },
    ]);
  });

  it("keeps only dates — no guest data in the output", () => {
    const output = JSON.stringify(parseBusyRanges(sample));
    expect(output).not.toMatch(/Jane|Phone|airbnb|HMXX|Adults/i);
  });

  it("ignores cancelled events", () => {
    const cancelled = sample.replace(
      "END:VEVENT",
      "STATUS:CANCELLED\r\nEND:VEVENT",
    );
    expect(parseBusyRanges(cancelled)).toEqual([]);
  });

  it("reads all-day events", () => {
    const allDay = [
      "BEGIN:VEVENT",
      "DTSTART;VALUE=DATE:20271101",
      "DTEND;VALUE=DATE:20271201",
      "END:VEVENT",
    ].join("\n");
    expect(parseBusyRanges(allDay)).toEqual([
      { from: "2027-11-01", to: "2027-12-01" },
    ]);
  });

  it("converts UTC times to the villa's date", () => {
    const utc = [
      "BEGIN:VEVENT",
      "DTSTART:20270626T230000Z",
      "DTEND:20270706T080000Z",
      "END:VEVENT",
    ].join("\n");
    expect(parseBusyRanges(utc)).toEqual([
      { from: "2027-06-27", to: "2027-07-06" },
    ]);
  });
});
