import { revalidateTag } from "next/cache";
import { Resend } from "resend";
import {
  OWNER_LOCALE,
  buildGuestEmail,
  buildOwnerEmail,
} from "@/emails/inquiryEmails";
import { AVAILABILITY_TAG, getAvailability } from "@/lib/availability";
import { findStayProblem, villaToday } from "@/lib/availability/ranges";
import {
  findContactProblems,
  findPartyProblem,
  partySize,
} from "@/lib/inquiry";
import { sendLeadEvent } from "@/lib/meta/conversions-api";
import { priceStay } from "@/lib/pricing";
import { getClientIp, isRateLimited } from "@/lib/rateLimit";
import { getPricingConfig } from "@/lib/sanity/queries";
import { loadTranslator } from "@/lib/serverTranslator";
import { parseInquiry, type InquiryRequest } from "./parseInquiry";

export const runtime = "nodejs";

const resendApiKey = process.env.RESEND_API_KEY || "";
const contactToEmail = process.env.CONTACT_TO_EMAIL || "";
const contactFromEmail =
  process.env.CONTACT_FROM_EMAIL ||
  "Villa Monte Calvia <onboarding@resend.dev>";
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://montecalvia.com"
).replace(/\/$/, "");

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function error(status: number, message: string, code?: string) {
  return Response.json({ message, ...(code ? { code } : {}) }, { status });
}

/** Mirrors the browser-side Lead event (same eventId for dedup). Fire-and-forget. */
function trackLead(request: Request, inquiry: InquiryRequest, total: number) {
  const { tracking } = inquiry;
  if (!tracking.consent || !tracking.eventId) return;
  const ip = getClientIp(request);
  void sendLeadEvent({
    eventId: tracking.eventId,
    email: inquiry.email,
    phone: inquiry.phone,
    firstName: inquiry.firstName,
    fbp: tracking.fbp,
    fbc: tracking.fbc,
    clientIp: ip === "unknown" ? undefined : ip,
    userAgent: request.headers.get("user-agent") || undefined,
    sourceUrl: request.headers.get("referer") || `${siteUrl}/contact`,
    customData: {
      currency: "EUR",
      value: total,
      num_guests: partySize(inquiry.party),
      arrive_date: inquiry.arrival,
      leave_date: inquiry.departure,
    },
  }).catch((err) => console.error("[meta-capi] unexpected error", err));
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const inquiry = parseInquiry(body);
  const { arrival, departure, party } = inquiry;
  const t = await loadTranslator(inquiry.locale);

  if (await isRateLimited(request, "booking-request")) {
    return error(429, t("contact.errorTooMany"));
  }
  if (inquiry.honeypot) return error(400, t("contact.errorGeneric"));
  if (findContactProblems(inquiry).length > 0) {
    return error(400, t("contact.errorRequired"));
  }
  const today = villaToday();
  if (
    !ISO_DATE_RE.test(arrival) ||
    !ISO_DATE_RE.test(departure) ||
    arrival < today
  ) {
    return error(400, t("contact.errorDates"));
  }

  const config = await getPricingConfig();
  if (!config) return error(500, t("contact.errorGeneric"));
  const { settings } = config;
  if (findPartyProblem(party, settings)) {
    return error(400, t("contact.errorParty", { max: settings.maxPeople }));
  }

  // Fresh feed read, bypassing the 10-minute cache: the last line of defence
  // against a portal booking made while the guest was filling in the form.
  const availability = await getAvailability({ fresh: true, config });
  const stayProblem = findStayProblem(
    arrival,
    departure,
    config,
    availability.busy,
    today,
  );
  if (stayProblem === "minNights") {
    return error(
      400,
      t("pricing.minNightsWarning", { count: settings.minNights }),
    );
  }
  const stay = priceStay(
    arrival,
    departure,
    config.periods,
    settings.cleaningFee,
  );
  if (stayProblem === "unavailable" && stay) {
    // Priced nights that are no longer free: someone booked them meanwhile.
    // Expire the cached feed so the guest's calendar refetch shows them.
    revalidateTag(AVAILABILITY_TAG, { expire: 0 });
    return error(409, t("pricing.datesTaken"), "dates_unavailable");
  }
  if (stayProblem || !stay) return error(400, t("contact.errorDates"));

  if (!resendApiKey || !contactToEmail) {
    return error(500, t("contact.errorGeneric"));
  }

  const tOwner = await loadTranslator(OWNER_LOCALE);
  const emailInput = { inquiry, stay, siteUrl };
  const resend = new Resend(resendApiKey);
  const [ownerResult, guestResult] = await Promise.all([
    resend.emails.send({
      from: contactFromEmail,
      to: contactToEmail,
      replyTo: inquiry.email,
      ...buildOwnerEmail(tOwner, emailInput, availability.verified),
    }),
    resend.emails.send({
      from: contactFromEmail,
      to: inquiry.email,
      replyTo: contactToEmail,
      ...buildGuestEmail(t, emailInput),
    }),
  ]);
  if (ownerResult.error || guestResult.error) {
    return error(502, t("contact.errorGeneric"));
  }

  trackLead(request, inquiry, stay.total);
  return Response.json({ ok: true });
}
