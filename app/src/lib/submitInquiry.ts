"use client";

import type { InquiryFormValues } from "@/components/InquiryForm";
import type { Party } from "@/lib/inquiry";
import { readFbCookies } from "@/lib/meta/fb-cookies";

export type SubmitResult =
  | { status: "sent" }
  | { status: "datesTaken" }
  | { status: "error"; message?: string };

type SubmitArgs = {
  arrival: string;
  departure: string;
  party: Party;
  form: InquiryFormValues;
  locale: string;
  pixelConsent: boolean;
};

/** Posts a booking request from the modal or the contact page. */
export async function submitInquiry({
  arrival,
  departure,
  party,
  form,
  locale,
  pixelConsent,
}: SubmitArgs): Promise<SubmitResult> {
  const eventId = crypto.randomUUID();
  const { fbp, fbc } = pixelConsent ? readFbCookies() : {};

  // Fire the browser-side Lead event before awaiting the request so it still
  // fires if the guest navigates away; CAPI mirrors it with the same eventId.
  if (pixelConsent) {
    window.fbq?.(
      "track",
      "Lead",
      { value: 0, currency: "EUR" },
      { eventID: eventId },
    );
  }

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        arriveDate: arrival,
        leaveDate: departure,
        adults: party.adults,
        children: party.children,
        childrenAges: party.childrenAges,
        firstName: form.firstName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        purpose: form.purpose.trim(),
        message: form.message.trim(),
        acceptTerms: form.acceptTerms,
        website: form.website,
        locale,
        eventId,
        consent: pixelConsent,
        fbp,
        fbc,
      }),
    });
    if (response.ok) return { status: "sent" };
    const data = await response.json().catch(() => ({}));
    if (response.status === 409 && data?.code === "dates_unavailable") {
      return { status: "datesTaken" };
    }
    return { status: "error", message: data?.message };
  } catch {
    return { status: "error" };
  }
}
