"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { DateRange } from "react-day-picker";
import { Link } from "@/i18n/navigation";
import {
  findStayProblem,
  toIsoDate,
  type StayProblem,
} from "@/lib/availability/ranges";
import {
  findContactProblems,
  findPartyProblem,
  type ContactProblem,
  type Party,
} from "@/lib/inquiry";
import { submitInquiry } from "@/lib/submitInquiry";
import { useConsent } from "./ConsentProvider";
import DatePickerModal from "./DatePickerModal";
import InquiryForm, {
  emptyInquiryForm,
  type InquiryFormValues,
} from "./InquiryForm";
import PartyInput from "./PartyInput";
import { usePricingModal } from "./PricingModalProvider";

type FormState = "idle" | "sending" | "success" | "error";

export default function ContactForm() {
  const {
    range: sharedRange,
    setRange: setSharedRange,
    config,
    busy,
    refreshAvailability,
  } = usePricingModal();
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(
    sharedRange,
  );
  const [showCalendar, setShowCalendar] = useState(false);
  const [party, setParty] = useState<Party>({
    adults: 2,
    children: 0,
    childrenAges: [],
  });
  const [form, setForm] = useState<InquiryFormValues>(emptyInquiryForm);
  const [tried, setTried] = useState(false);
  const t = useTranslations("contact");
  const tp = useTranslations("pricing");
  const locale = useLocale();
  const { consent } = useConsent();

  useEffect(() => {
    window.fbq?.("track", "ViewContent", { content_name: "Contact Page" });
  }, []);

  const arrival = dateRange?.from ? toIsoDate(dateRange.from) : null;
  const departure = dateRange?.to ? toIsoDate(dateRange.to) : null;
  const stayProblem: StayProblem | "missing" | null = useMemo(() => {
    if (!config) return null;
    if (!arrival || !departure) return "missing";
    return findStayProblem(
      arrival,
      departure,
      config,
      busy,
      toIsoDate(new Date()),
    );
  }, [arrival, departure, config, busy]);
  const contactProblems: ContactProblem[] = tried
    ? findContactProblems(form)
    : [];

  function formatDate(date: Date): string {
    return date.toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function openCalendar() {
    refreshAvailability();
    setShowCalendar(true);
  }

  function changeRange(range: DateRange | undefined) {
    setDateRange(range);
    setSharedRange(range);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTried(true);
    setMessage(null);
    if (!config) return;

    if (stayProblem === "missing" || !arrival || !departure) {
      setMessage(t("errorDates"));
      return;
    }
    if (stayProblem === "minNights") {
      setMessage(tp("minNightsWarning", { count: config.settings.minNights }));
      return;
    }
    if (stayProblem) {
      setMessage(tp("datesRequired"));
      return;
    }
    if (findPartyProblem(party, config.settings)) return;
    if (findContactProblems(form).length > 0) return;

    setState("sending");
    const result = await submitInquiry({
      arrival,
      departure,
      party,
      form,
      locale,
      pixelConsent: consent === "granted",
    });
    if (result.status === "sent") {
      setState("success");
    } else if (result.status === "datesTaken") {
      setState("idle");
      changeRange(undefined);
      setMessage(tp("datesTaken"));
    } else {
      setState("error");
      setMessage(result.message || t("errorGeneric"));
    }
  }

  const inputClass =
    "rounded-xl border border-[var(--surface)] bg-white px-4 py-3 text-base text-[var(--foreground)]";

  if (state === "success") {
    return (
      <div className="grid place-items-center gap-6 rounded-2xl border border-[var(--surface)] bg-white px-8 py-16 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-10 w-10 text-emerald-600"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-[var(--foreground)]">
          {t("successTitle")}
        </h2>
        <p className="text-[var(--muted)]">{t("successMessage")}</p>
        <p className="text-sm text-[var(--muted)]">{t("successEmailNote")}</p>
        <Link
          href="/villa"
          className="mt-2 inline-block rounded-xl bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_34px_-12px_var(--shadow-brand)] transition hover:-translate-y-0.5 hover:bg-[var(--brand-hover)] hover:shadow-[0_22px_50px_-16px_var(--shadow-brand-strong)]"
        >
          {t("successCta")}
        </Link>
      </div>
    );
  }

  return (
    <form
      className="grid gap-6 rounded-2xl border border-[var(--surface)] bg-white p-8"
      onSubmit={handleSubmit}
      autoComplete="off"
    >
      <div className="grid gap-2">
        <span className="text-sm font-medium text-[var(--muted)]">
          {t("arriveDate")} / {t("leaveDate")} *
        </span>
        <button
          type="button"
          className={`${inputClass} cursor-pointer text-left ${
            dateRange?.from ? "text-[var(--foreground)]" : "text-[var(--muted)]"
          }`}
          onClick={openCalendar}
        >
          {dateRange?.from && dateRange?.to
            ? `${formatDate(dateRange.from)} → ${formatDate(dateRange.to)}`
            : t("selectDates")}
        </button>
        {showCalendar && config && (
          <DatePickerModal
            config={config}
            busy={busy}
            range={dateRange}
            onRangeChange={changeRange}
            onClose={() => setShowCalendar(false)}
          />
        )}
      </div>

      {config && (
        <PartyInput
          value={party}
          onChange={setParty}
          settings={config.settings}
          showErrors={tried}
        />
      )}

      <InquiryForm
        values={form}
        onChange={setForm}
        problems={contactProblems}
        disabled={state === "sending"}
      />

      {message && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {message}
        </div>
      )}

      <button
        className="rounded-xl bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_34px_-12px_var(--shadow-brand)] transition hover:-translate-y-0.5 hover:bg-[var(--brand-hover)] hover:shadow-[0_22px_50px_-16px_var(--shadow-brand-strong)] disabled:opacity-60"
        type="submit"
        disabled={state === "sending"}
      >
        {state === "sending" ? t("sending") : t("send")}
      </button>
      <p className="-mt-3 text-center text-xs text-[var(--muted)]">
        {tp("requestNote")}
      </p>
    </form>
  );
}
