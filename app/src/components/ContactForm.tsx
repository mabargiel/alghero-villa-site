"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useDatesProblemMessage, useInquiry } from "@/hooks/useInquiry";
import CollapsedDateInput from "./CollapsedDateInput";
import DatePickerModal from "./DatePickerModal";
import { PRIMARY_BUTTON_CLASS } from "./formStyles";
import InquiryForm from "./InquiryForm";
import PartyInput from "./PartyInput";
import { usePricingModal } from "./PricingModalProvider";

/** The /contact booking request: same fields, rules and payload as the modal. */
export default function ContactForm() {
  const t = useTranslations("contact");
  const tp = useTranslations("pricing");
  const { refreshAvailability } = usePricingModal();
  const inquiry = useInquiry();
  const datesMessage = useDatesProblemMessage();
  const [showCalendar, setShowCalendar] = useState(false);
  const {
    config,
    busy,
    range,
    setRange,
    datesProblem,
    party,
    setParty,
    form,
    setForm,
    triedSubmit,
    contactProblems,
    submitState,
    serverMessage,
    submit,
  } = inquiry;

  useEffect(() => {
    window.fbq?.("track", "ViewContent", { content_name: "Contact Page" });
  }, []);

  function openCalendar() {
    refreshAvailability();
    setShowCalendar(true);
  }

  if (submitState === "sent") {
    return (
      <div className="grid place-items-center gap-6 rounded-2xl border border-[var(--surface)] bg-white px-8 py-16 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
          <Check className="h-10 w-10 text-emerald-600" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold text-[var(--foreground)]">
          {t("successTitle")}
        </h2>
        <p className="text-[var(--muted)]">{t("successMessage")}</p>
        <p className="text-sm text-[var(--muted)]">{t("successEmailNote")}</p>
        <Link
          href="/villa"
          className={`mt-2 inline-block ${PRIMARY_BUTTON_CLASS}`}
        >
          {t("successCta")}
        </Link>
      </div>
    );
  }

  const dateError = triedSubmit ? datesMessage(datesProblem) : null;
  let message: string | null = null;
  if (submitState === "datesTaken") message = tp("datesTaken");
  else if (submitState === "error")
    message = serverMessage || t("errorGeneric");

  return (
    <form
      className="grid gap-6 rounded-2xl border border-[var(--surface)] bg-white p-8"
      onSubmit={async (event) => {
        event.preventDefault();
        // Taken dates are cleared so the guest picks new ones; the rest stays.
        if ((await submit()) === "datesTaken") setRange(undefined);
      }}
      autoComplete="off"
    >
      <div className="grid gap-2">
        <span className="text-sm font-medium text-[var(--muted)]">
          {t("arriveDate")} / {t("leaveDate")} *
        </span>
        <CollapsedDateInput
          range={range}
          onExpand={openCalendar}
          invalid={Boolean(dateError)}
        />
        {dateError && (
          <p className="text-sm text-rose-700" role="alert">
            {dateError}
          </p>
        )}
        {showCalendar && config && (
          <DatePickerModal
            config={config}
            busy={busy}
            range={range}
            onRangeChange={setRange}
            onClose={() => setShowCalendar(false)}
          />
        )}
      </div>

      {config && (
        <PartyInput
          value={party}
          onChange={setParty}
          settings={config.settings}
          showErrors={triedSubmit}
        />
      )}

      <InquiryForm
        values={form}
        onChange={setForm}
        problems={contactProblems}
        disabled={submitState === "sending"}
      />

      {message && (
        <div
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          role="alert"
        >
          {message}
        </div>
      )}

      <button
        className={PRIMARY_BUTTON_CLASS}
        type="submit"
        disabled={submitState === "sending"}
      >
        {submitState === "sending" ? t("sending") : t("send")}
      </button>
      <p className="-mt-3 text-center text-xs text-[var(--muted)]">
        {tp("requestNote")}
      </p>
    </form>
  );
}
