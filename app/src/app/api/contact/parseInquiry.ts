import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import type { Party } from "@/lib/inquiry";

export type Locale = (typeof routing.locales)[number];

/** The booking request as posted by `submitInquiry`, trimmed and typed. */
export type InquiryRequest = {
  locale: Locale;
  honeypot: string;
  firstName: string;
  email: string;
  phone: string;
  purpose: string;
  message: string;
  acceptTerms: boolean;
  arrival: string;
  departure: string;
  party: Party;
  tracking: {
    consent: boolean;
    eventId: string;
    fbp?: string;
    fbc?: string;
  };
};

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function optionalText(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

export function parseInquiry(body: Record<string, unknown>): InquiryRequest {
  return {
    locale: hasLocale(routing.locales, body.locale)
      ? body.locale
      : routing.defaultLocale,
    honeypot: text(body.website, 200),
    firstName: text(body.firstName, 120),
    email: text(body.email, 254),
    phone: text(body.phone, 40),
    purpose: text(body.purpose, 120),
    message: text(body.message, 4000),
    acceptTerms: body.acceptTerms === true,
    arrival: text(body.arriveDate, 10),
    departure: text(body.leaveDate, 10),
    party: {
      adults: Number(body.adults),
      children: Number(body.children ?? 0),
      childrenAges: Array.isArray(body.childrenAges)
        ? body.childrenAges.map((age: unknown) =>
            typeof age === "number" ? age : null,
          )
        : [],
    },
    tracking: {
      consent: body.consent === true,
      eventId: text(body.eventId, 100),
      fbp: optionalText(body.fbp),
      fbc: optionalText(body.fbc),
    },
  };
}
