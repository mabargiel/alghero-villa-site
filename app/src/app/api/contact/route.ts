import { checkRateLimit } from "@vercel/firewall";
import { createTranslator } from "next-intl";
import { Resend } from "resend";
import ConfirmationEmail from "@/emails/ConfirmationEmail";
import OwnerNotificationEmail, {
  type OwnerEmailRow,
} from "@/emails/OwnerNotificationEmail";
import { readFeed } from "@/lib/availability";
import {
  blocksToRanges,
  findStayProblem,
  isNightBusy,
  mergeRanges,
} from "@/lib/availability/ranges";
import { formatPrice } from "@/lib/format";
import {
  findContactProblems,
  findPartyProblem,
  partySize,
  type Party,
} from "@/lib/inquiry";
import { sendLeadEvent } from "@/lib/meta/conversions-api";
import { addDaysIso, nightsBetween, priceStay } from "@/lib/pricing";
import { getPricingConfig } from "@/lib/sanity/queries";

export const runtime = "nodejs";

const resendApiKey = process.env.RESEND_API_KEY || "";
const contactToEmail = process.env.CONTACT_TO_EMAIL || "";
const contactFromEmail =
  process.env.CONTACT_FROM_EMAIL ||
  "Villa Monte Calvia <onboarding@resend.dev>";
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://montecalvia.com"
).replace(/\/$/, "");

const SUPPORTED_LOCALES = ["en", "it", "pl", "es", "fr", "de"] as const;
type Locale = (typeof SUPPORTED_LOCALES)[number];
const OWNER_LOCALE: Locale = "pl";
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Fallback limiter for local and preview runs where the Vercel firewall rule is
// not available. Per instance only; production relies on `booking-request`.
const rateLimitWindowMs = 10 * 60 * 1000;
const rateLimitMax = 5;
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

function isLocallyRateLimited(ip: string) {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);
  if (!entry || entry.resetAt < now) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + rateLimitWindowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > rateLimitMax;
}

async function isRateLimited(request: Request, ip: string) {
  if (process.env.VERCEL) {
    try {
      const { rateLimited, error } = await checkRateLimit("booking-request", {
        request,
        timeout: 2000,
      });
      if (!error) return rateLimited;
      if (error !== "not-found") return error === "blocked";
    } catch (error) {
      console.error(
        "[contact] firewall rate limit check failed:",
        error instanceof Error ? error.message : error,
      );
    }
  }
  return isLocallyRateLimited(ip);
}

type Messages = typeof import("../../../../messages/en.json");

async function loadMessages(locale: Locale): Promise<Messages> {
  return (await import(`../../../../messages/${locale}.json`)).default;
}

function translatorFor(locale: Locale, messages: Messages) {
  return createTranslator({ locale, messages });
}

function formatLongDate(iso: string, locale: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatShortRange(arrival: string, departure: string) {
  const fmt = (iso: string, withYear: boolean) => {
    const [year, month, day] = iso.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(
      "en-GB",
      {
        day: "numeric",
        month: "short",
        ...(withYear ? { year: "numeric" } : {}),
        timeZone: "UTC",
      },
    );
  };
  return `${fmt(arrival, false)}–${fmt(departure, true)}`;
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function error(status: number, message: string, code?: string) {
  return Response.json({ message, ...(code ? { code } : {}) }, { status });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const body = await request.json().catch(() => ({}));
  const locale: Locale = SUPPORTED_LOCALES.includes(body.locale)
    ? body.locale
    : "en";
  const guestMessages = await loadMessages(locale);
  const tErr = translatorFor(locale, guestMessages);

  if (await isRateLimited(request, ip)) {
    return error(429, tErr("contact.errorTooMany"));
  }
  if (text(body.website, 200)) {
    return error(400, tErr("contact.errorGeneric"));
  }

  const firstName = text(body.firstName, 120);
  const email = text(body.email, 254);
  const phone = text(body.phone, 40);
  const purpose = text(body.purpose, 120);
  const message = text(body.message, 4000);
  const arrival = text(body.arriveDate, 10);
  const departure = text(body.leaveDate, 10);
  const party: Party = {
    adults: Number(body.adults),
    children: Number(body.children ?? 0),
    childrenAges: Array.isArray(body.childrenAges)
      ? body.childrenAges.map((age: unknown) =>
          typeof age === "number" ? age : null,
        )
      : [],
  };

  if (
    findContactProblems({
      firstName,
      email,
      phone,
      acceptTerms: body.acceptTerms === true,
    }).length > 0
  ) {
    return error(400, tErr("contact.errorRequired"));
  }
  if (!ISO_DATE_RE.test(arrival) || !ISO_DATE_RE.test(departure)) {
    return error(400, tErr("contact.errorDates"));
  }

  const config = await getPricingConfig();
  if (!config) return error(500, tErr("contact.errorGeneric"));
  const { settings } = config;

  if (findPartyProblem(party, settings)) {
    return error(400, tErr("contact.errorParty", { max: settings.maxPeople }));
  }

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Rome",
  }).format(new Date());
  const blocks = blocksToRanges(config.blocks);
  const stayProblem = findStayProblem(
    arrival,
    departure,
    config,
    blocks,
    today,
  );
  if (stayProblem === "minNights") {
    return error(
      400,
      tErr("pricing.minNightsWarning", { count: settings.minNights }),
    );
  }
  if (stayProblem) return error(400, tErr("contact.errorDates"));

  // Fresh read, bypassing the 10-minute cache: the last line of defence
  // against a portal booking made while the guest was filling in the form.
  const feed = await readFeed({ fresh: true });
  const busy = mergeRanges([...feed.busy, ...blocks]);
  const nights = nightsBetween(arrival, departure);
  for (let i = 0; i < nights; i++) {
    if (isNightBusy(addDaysIso(arrival, i), busy)) {
      return error(409, tErr("pricing.datesTaken"), "dates_unavailable");
    }
  }

  const stay = priceStay(
    arrival,
    departure,
    config.periods,
    settings.cleaningFee,
  );
  if (!stay) return error(400, tErr("contact.errorDates"));

  if (!resendApiKey || !contactToEmail) {
    return error(500, tErr("contact.errorGeneric"));
  }

  const guests = partySize(party);
  const ownerMessages = await loadMessages(OWNER_LOCALE);
  const tOwner = translatorFor(OWNER_LOCALE, ownerMessages);
  const tGuest = translatorFor(locale, guestMessages);
  const euro = (amount: number, inLocale: string) =>
    `${formatPrice(inLocale, amount)} €`;

  const childrenValue =
    party.children === 0
      ? "0"
      : `${party.children} (${tOwner("ownerEmail.childrenAges", {
          ages: party.childrenAges.join(", "),
        })})`;
  const priceRows: OwnerEmailRow[] = [
    ...stay.segments.map((segment) => ({
      label: segment.label,
      value: `${tOwner("pricing.nightsCount", { count: segment.nights })} × ${euro(segment.pricePerNight, OWNER_LOCALE)} = ${euro(segment.total, OWNER_LOCALE)}${segment.isPromotion ? ` (${tOwner("pricing.promotion")})` : ""}`,
    })),
    {
      label: tOwner("ownerEmail.cleaningLabel"),
      value: euro(stay.cleaningFee, OWNER_LOCALE),
    },
  ];

  const resend = new Resend(resendApiKey);
  const [ownerResult, guestResult] = await Promise.all([
    resend.emails.send({
      from: contactFromEmail,
      to: contactToEmail,
      replyTo: email,
      subject: tOwner("ownerEmail.subject", {
        dates: formatShortRange(arrival, departure),
        guests,
        firstName,
      }),
      react: OwnerNotificationEmail({
        siteUrl,
        content: {
          heading: tOwner("ownerEmail.heading", { firstName }),
          warning: feed.verified
            ? undefined
            : tOwner("ownerEmail.availabilityNotVerified"),
          sections: [
            {
              title: tOwner("ownerEmail.contactSection"),
              rows: [
                { label: tOwner("ownerEmail.nameLabel"), value: firstName },
                { label: tOwner("ownerEmail.emailLabel"), value: email },
                { label: tOwner("ownerEmail.phoneLabel"), value: phone },
                {
                  label: tOwner("ownerEmail.languageLabel"),
                  value: locale.toUpperCase(),
                },
              ],
            },
            {
              title: tOwner("ownerEmail.staySection"),
              rows: [
                {
                  label: tOwner("ownerEmail.arrivalLabel"),
                  value: formatLongDate(arrival, OWNER_LOCALE),
                },
                {
                  label: tOwner("ownerEmail.departureLabel"),
                  value: formatLongDate(departure, OWNER_LOCALE),
                },
                {
                  label: tOwner("ownerEmail.nightsLabel"),
                  value: String(stay.nights),
                },
                {
                  label: tOwner("ownerEmail.adultsLabel"),
                  value: String(party.adults),
                },
                {
                  label: tOwner("ownerEmail.childrenLabel"),
                  value: childrenValue,
                },
                {
                  label: tOwner("ownerEmail.purposeLabel"),
                  value: purpose || "—",
                },
              ],
            },
          ],
          priceTitle: tOwner("ownerEmail.priceSection"),
          priceRows,
          totalLabel: tOwner("ownerEmail.totalLabel"),
          total: euro(stay.total, OWNER_LOCALE),
          messageTitle: tOwner("ownerEmail.messageSection"),
          message: message || "—",
        },
      }),
    }),
    resend.emails.send({
      from: contactFromEmail,
      to: email,
      replyTo: contactToEmail,
      subject: tGuest("confirmationEmail.subject"),
      react: ConfirmationEmail({
        siteUrl,
        text: {
          greeting: tGuest("confirmationEmail.greeting", { firstName }),
          request: tGuest("confirmationEmail.request", {
            arrival: formatLongDate(arrival, locale),
            departure: formatLongDate(departure, locale),
            nights: stay.nights,
            guests,
            total: formatPrice(locale, stay.total),
          }),
          notConfirmed: tGuest("confirmationEmail.notConfirmed"),
          signature: tGuest("confirmationEmail.signature"),
        },
      }),
    }),
  ]);

  if (ownerResult.error || guestResult.error) {
    return error(502, tErr("contact.errorGeneric"));
  }

  // Mirror the browser-side Lead event (same eventId for dedup). Fire-and-forget.
  const eventId = typeof body.eventId === "string" ? body.eventId : "";
  if (body.consent === true && eventId) {
    void sendLeadEvent({
      eventId,
      email,
      phone,
      firstName,
      fbp: typeof body.fbp === "string" ? body.fbp : undefined,
      fbc: typeof body.fbc === "string" ? body.fbc : undefined,
      clientIp: ip !== "unknown" ? ip : undefined,
      userAgent: request.headers.get("user-agent") || undefined,
      sourceUrl: request.headers.get("referer") || `${siteUrl}/contact`,
      customData: {
        currency: "EUR",
        value: stay.total,
        num_guests: guests,
        arrive_date: arrival,
        leave_date: departure,
      },
    }).catch((err) => console.error("[meta-capi] unexpected error", err));
  }

  return Response.json({ ok: true });
}
