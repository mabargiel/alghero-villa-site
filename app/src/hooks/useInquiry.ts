"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useConsent } from "@/components/ConsentProvider";
import { usePricingModal } from "@/components/PricingModalProvider";
import {
  findStayProblem,
  toIsoDate,
  villaToday,
  type StayProblem,
} from "@/lib/availability/ranges";
import {
  EMPTY_INQUIRY_FORM,
  INITIAL_PARTY,
  findContactProblems,
  findPartyProblem,
  type ContactProblem,
  type InquiryFormValues,
  type Party,
} from "@/lib/inquiry";
import { submitInquiry } from "@/lib/submitInquiry";

export type SubmitState = "idle" | "sending" | "sent" | "error" | "datesTaken";
export type DatesProblem = StayProblem | "missing";

/**
 * The booking-request flow shared by the pricing modal and the contact page:
 * the chosen dates (held by `PricingModalProvider`), the party, the contact
 * fields, their validation and the submit.
 */
export function useInquiry() {
  const { range, setRange, config, busy, refreshAvailability } =
    usePricingModal();
  const locale = useLocale();
  const { consent } = useConsent();

  const [party, setParty] = useState<Party>(INITIAL_PARTY);
  const [form, setForm] = useState<InquiryFormValues>(EMPTY_INQUIRY_FORM);
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [serverMessage, setServerMessage] = useState<string>();

  const arrival = range?.from ? toIsoDate(range.from) : null;
  const departure = range?.to ? toIsoDate(range.to) : null;

  let datesProblem: DatesProblem | null = "missing";
  if (config && arrival && departure) {
    datesProblem = findStayProblem(
      arrival,
      departure,
      config,
      busy,
      villaToday(),
    );
  }
  const partyProblem = config ? findPartyProblem(party, config.settings) : null;
  const contactProblems: ContactProblem[] = triedSubmit
    ? findContactProblems(form)
    : [];

  /** Validates everything and sends; resolves to the resulting state. */
  async function submit(): Promise<SubmitState> {
    setTriedSubmit(true);
    setServerMessage(undefined);
    if (
      !arrival ||
      !departure ||
      datesProblem ||
      partyProblem ||
      findContactProblems(form).length > 0
    ) {
      return submitState;
    }

    setSubmitState("sending");
    const result = await submitInquiry({
      arrival,
      departure,
      party,
      form,
      locale,
      pixelConsent: consent === "granted",
    });
    if (result.status === "datesTaken") refreshAvailability({ force: true });
    if (result.status === "error") setServerMessage(result.message);
    const next: SubmitState = result.status === "sent" ? "sent" : result.status;
    setSubmitState(next);
    return next;
  }

  /** Clears the taken dates so the guest can pick new ones, keeping the rest. */
  function chooseNewDates() {
    setRange(undefined);
    setSubmitState("idle");
  }

  return {
    config,
    busy,
    range,
    setRange,
    arrival,
    departure,
    datesProblem,
    party,
    setParty,
    partyProblem,
    form,
    setForm,
    triedSubmit,
    contactProblems,
    submitState,
    serverMessage,
    submit,
    chooseNewDates,
  };
}

/** The message shown under the dates for a problem with the chosen stay. */
export function useDatesProblemMessage() {
  const t = useTranslations("pricing");
  const { config } = usePricingModal();
  return (problem: DatesProblem | null): string | null => {
    if (!problem) return null;
    if (problem === "minNights") {
      return t("minNightsWarning", {
        count: config?.settings.minNights ?? 0,
      });
    }
    return t("datesRequired");
  };
}
