import type { ReactElement } from "react";
import type { InquiryRequest } from "@/app/api/contact/parseInquiry";
import { formatLongIsoDate, formatShortIsoRange } from "@/lib/date";
import { formatEuro, formatPrice } from "@/lib/format";
import { partySize } from "@/lib/inquiry";
import type { StayPrice } from "@/lib/pricing";
import type { Translator } from "@/lib/serverTranslator";
import ConfirmationEmail from "./ConfirmationEmail";
import OwnerNotificationEmail, {
  type OwnerEmailRow,
} from "./OwnerNotificationEmail";

/** The owner reads requests in Polish whatever language the guest used. */
export const OWNER_LOCALE = "pl";

type EmailParts = { subject: string; react: ReactElement };

type InquiryEmailInput = {
  inquiry: InquiryRequest;
  stay: StayPrice;
  siteUrl: string;
};

function priceRows(t: Translator, stay: StayPrice): OwnerEmailRow[] {
  const euro = (amount: number) => formatEuro(OWNER_LOCALE, amount);
  return [
    ...stay.segments.map((segment) => {
      const promotion = segment.isPromotion
        ? ` (${t("pricing.promotion")})`
        : "";
      const nights = t("pricing.nightsCount", { count: segment.nights });
      return {
        label: segment.label,
        value: `${nights} × ${euro(segment.pricePerNight)} = ${euro(segment.total)}${promotion}`,
      };
    }),
    { label: t("ownerEmail.cleaningLabel"), value: euro(stay.cleaningFee) },
  ];
}

export function buildOwnerEmail(
  t: Translator,
  { inquiry, stay, siteUrl }: InquiryEmailInput,
  availabilityVerified: boolean,
): EmailParts {
  const { party, firstName, arrival, departure } = inquiry;
  const childrenValue =
    party.children === 0
      ? "0"
      : `${party.children} (${t("ownerEmail.childrenAges", {
          ages: party.childrenAges.join(", "),
        })})`;

  return {
    subject: t("ownerEmail.subject", {
      dates: formatShortIsoRange(arrival, departure),
      guests: partySize(party),
      firstName,
    }),
    react: OwnerNotificationEmail({
      siteUrl,
      content: {
        heading: t("ownerEmail.heading", { firstName }),
        warning: availabilityVerified
          ? undefined
          : t("ownerEmail.availabilityNotVerified"),
        sections: [
          {
            title: t("ownerEmail.contactSection"),
            rows: [
              { label: t("ownerEmail.nameLabel"), value: firstName },
              { label: t("ownerEmail.emailLabel"), value: inquiry.email },
              { label: t("ownerEmail.phoneLabel"), value: inquiry.phone },
              {
                label: t("ownerEmail.languageLabel"),
                value: inquiry.locale.toUpperCase(),
              },
            ],
          },
          {
            title: t("ownerEmail.staySection"),
            rows: [
              {
                label: t("ownerEmail.arrivalLabel"),
                value: formatLongIsoDate(arrival, OWNER_LOCALE),
              },
              {
                label: t("ownerEmail.departureLabel"),
                value: formatLongIsoDate(departure, OWNER_LOCALE),
              },
              {
                label: t("ownerEmail.nightsLabel"),
                value: String(stay.nights),
              },
              {
                label: t("ownerEmail.adultsLabel"),
                value: String(party.adults),
              },
              { label: t("ownerEmail.childrenLabel"), value: childrenValue },
              {
                label: t("ownerEmail.purposeLabel"),
                value: inquiry.purpose || "—",
              },
            ],
          },
        ],
        priceTitle: t("ownerEmail.priceSection"),
        priceRows: priceRows(t, stay),
        totalLabel: t("ownerEmail.totalLabel"),
        total: formatEuro(OWNER_LOCALE, stay.total),
        messageTitle: t("ownerEmail.messageSection"),
        message: inquiry.message || "—",
      },
    }),
  };
}

export function buildGuestEmail(
  t: Translator,
  { inquiry, stay, siteUrl }: InquiryEmailInput,
): EmailParts {
  const { locale } = inquiry;
  return {
    subject: t("confirmationEmail.subject"),
    react: ConfirmationEmail({
      siteUrl,
      text: {
        greeting: t("confirmationEmail.greeting", {
          firstName: inquiry.firstName,
        }),
        request: t("confirmationEmail.request", {
          arrival: formatLongIsoDate(inquiry.arrival, locale),
          departure: formatLongIsoDate(inquiry.departure, locale),
          nights: stay.nights,
          guests: partySize(inquiry.party),
          total: formatPrice(locale, stay.total),
        }),
        notConfirmed: t("confirmationEmail.notConfirmed"),
        signature: t("confirmationEmail.signature"),
      },
    }),
  };
}
