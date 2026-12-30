"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { useConsent } from "@/components/ConsentProvider";
import { useInquiry } from "@/hooks/useInquiry";
import { isInquiryDirty } from "@/lib/inquiry";
import { priceStay } from "@/lib/pricing";
import AvailabilityCalendar from "./AvailabilityCalendar";
import ChooseStage from "./pricing-modal/ChooseStage";
import DiscardPrompt from "./pricing-modal/DiscardPrompt";
import InquiryStage from "./pricing-modal/InquiryStage";
import ReviewStage from "./pricing-modal/ReviewStage";
import SentStage from "./pricing-modal/SentStage";

type Stage = "choose" | "choose-calendar" | "review" | "inquiry" | "sent";

/** Where the back arrow (and Escape on the calendar) leads from each stage. */
const PREV_STAGE: Record<Stage, Stage | null> = {
  choose: null,
  "choose-calendar": "choose",
  review: "choose",
  inquiry: "review",
  sent: null,
};

const STAGE_TITLE_KEY = {
  choose: "stageChoose",
  "choose-calendar": "stageCalendar",
  review: "stageReview",
  inquiry: "stageInquiry",
  sent: "stageSent",
} as const satisfies Record<Stage, string>;

export default function PricingModal({
  onClose,
}: Readonly<{ onClose: () => void }>) {
  const t = useTranslations("pricing");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { consent } = useConsent();
  const inquiry = useInquiry();
  const { config, busy, range, setRange, arrival, departure, party } = inquiry;

  const [currentStage, setCurrentStage] = useState<Stage>("choose");
  const [closePrompt, setClosePrompt] = useState(false);
  const stage: Stage = inquiry.submitState === "sent" ? "sent" : currentStage;

  const stay = useMemo(() => {
    if (!config || !arrival || !departure) return null;
    return priceStay(
      arrival,
      departure,
      config.periods,
      config.settings.cleaningFee,
    );
  }, [arrival, departure, config]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  function attemptClose() {
    if (stage === "inquiry" && isInquiryDirty(inquiry.form)) {
      setClosePrompt(true);
      return;
    }
    onClose();
  }

  /** Escape or a backdrop click: leave the calendar first, then close. */
  function dismiss() {
    if (closePrompt) {
      setClosePrompt(false);
    } else if (stage === "choose-calendar") {
      setCurrentStage("choose");
    } else {
      attemptClose();
    }
  }

  function goToInquiry() {
    if (consent === "granted") {
      window.fbq?.("track", "InitiateCheckout", { value: 0, currency: "EUR" });
    }
    setCurrentStage("inquiry");
  }

  function chooseNewDates() {
    inquiry.chooseNewDates();
    setCurrentStage("choose");
  }

  if (!config) return null;
  const prevStage = PREV_STAGE[stage];

  return (
    <dialog
      ref={dialogRef}
      className="pricing-modal-backdrop fixed inset-0 z-50 m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-4 backdrop:bg-black/50"
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onMouseDown={(e) => {
        if (e.target === dialogRef.current) dismiss();
      }}
    >
      <div className="flex min-h-full items-center justify-center">
        <div
          className={`pricing-modal-content relative flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-2xl bg-[var(--background)] shadow-[0_25px_60px_-12px_rgba(0,0,0,0.35)] ${
            stage === "choose-calendar" ? "max-w-3xl" : "max-w-lg"
          }`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-[var(--surface-strong)]/60 px-5 py-4">
            <div className="flex items-center gap-3">
              {prevStage && (
                <button
                  type="button"
                  onClick={() => setCurrentStage(prevStage)}
                  aria-label={t("back")}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
              )}
              <h2 className="font-sans text-base font-semibold text-[var(--foreground)] not-italic">
                {t(STAGE_TITLE_KEY[stage])}
              </h2>
            </div>
            <button
              type="button"
              onClick={attemptClose}
              aria-label={t("close")}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--muted)] transition hover:bg-[var(--surface-strong)] hover:text-[var(--foreground)]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="flex min-h-0 flex-1 flex-col overflow-hidden px-5 py-5"
            aria-live="polite"
          >
            {stage === "choose" && (
              <ChooseStage
                inquiry={inquiry}
                onOpenCalendar={() => setCurrentStage("choose-calendar")}
                onAdvance={() => setCurrentStage("review")}
              />
            )}
            {stage === "choose-calendar" && (
              <AvailabilityCalendar
                config={config}
                busy={busy}
                range={range}
                onRangeChange={setRange}
                onConfirm={() => setCurrentStage("choose")}
              />
            )}
            {stage === "review" && stay && arrival && departure && (
              <ReviewStage
                stay={stay}
                arrival={arrival}
                departure={departure}
                party={party}
                settings={config.settings}
                onNext={goToInquiry}
              />
            )}
            {stage === "inquiry" && (
              <InquiryStage
                inquiry={inquiry}
                onChooseNewDates={chooseNewDates}
              />
            )}
            {stage === "sent" && <SentStage onClose={onClose} />}
          </div>

          {closePrompt && (
            <DiscardPrompt
              onKeep={() => setClosePrompt(false)}
              onDiscard={() => {
                setClosePrompt(false);
                onClose();
              }}
            />
          )}
        </div>
      </div>
    </dialog>
  );
}
