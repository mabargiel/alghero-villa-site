"use client";

import { useTranslations } from "next-intl";
import InquiryForm from "@/components/InquiryForm";
import StageProgress from "@/components/StageProgress";
import { PRIMARY_BUTTON_CLASS } from "@/components/formStyles";
import type { useInquiry } from "@/hooks/useInquiry";

type InquiryStageProps = Readonly<{
  inquiry: ReturnType<typeof useInquiry>;
  onChooseNewDates: () => void;
}>;

/** Stage 3: contact details and the submit, including the "dates taken" path. */
export default function InquiryStage({
  inquiry,
  onChooseNewDates,
}: InquiryStageProps) {
  const t = useTranslations("pricing");
  const { form, setForm, contactProblems, submitState, submit } = inquiry;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      className="flex h-full flex-col"
      autoComplete="off"
    >
      <StageProgress current={3} total={3} />
      <div className="flex-1 overflow-y-auto">
        <InquiryForm
          values={form}
          onChange={setForm}
          problems={contactProblems}
          disabled={submitState === "sending"}
        />
        {submitState === "datesTaken" && (
          <div
            className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-[var(--foreground)]"
            role="alert"
          >
            <p>{t("datesTaken")}</p>
            <button
              type="button"
              onClick={onChooseNewDates}
              className="mt-2 font-semibold text-[var(--brand)] underline underline-offset-2"
            >
              {t("chooseNewDates")}
            </button>
          </div>
        )}
        {submitState === "error" && (
          <p
            className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            role="alert"
          >
            {t("submitError")}
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={submitState === "sending"}
        className={`mt-5 ${PRIMARY_BUTTON_CLASS}`}
      >
        {submitState === "sending" ? t("sending") : t("sendInquiry")}
      </button>
      <p className="mt-2 text-center text-xs text-[var(--muted)]">
        {t("requestNote")}
      </p>
    </form>
  );
}
