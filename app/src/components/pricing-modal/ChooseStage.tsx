"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import CollapsedDateInput from "@/components/CollapsedDateInput";
import PartyInput from "@/components/PartyInput";
import StageProgress from "@/components/StageProgress";
import { PRIMARY_BUTTON_CLASS } from "@/components/formStyles";
import { useDatesProblemMessage, type useInquiry } from "@/hooks/useInquiry";

type ChooseStageProps = Readonly<{
  inquiry: ReturnType<typeof useInquiry>;
  onOpenCalendar: () => void;
  onAdvance: () => void;
}>;

/** Stage 1: dates and party. Errors show only after a first advance attempt. */
export default function ChooseStage({
  inquiry,
  onOpenCalendar,
  onAdvance,
}: ChooseStageProps) {
  const t = useTranslations("pricing");
  const datesMessage = useDatesProblemMessage();
  const [tried, setTried] = useState(false);
  const { config, range, datesProblem, party, setParty, partyProblem } =
    inquiry;
  if (!config) return null;

  function advance() {
    if (datesProblem || partyProblem) {
      setTried(true);
      return;
    }
    onAdvance();
  }

  const dateError = tried ? datesMessage(datesProblem) : null;

  return (
    <div className="flex h-full flex-col">
      <StageProgress current={1} total={3} />
      <div className="flex flex-1 flex-col gap-4">
        <div>
          <CollapsedDateInput
            range={range}
            onExpand={onOpenCalendar}
            invalid={Boolean(dateError)}
          />
          {dateError && (
            <p className="mt-2 text-sm text-rose-700" role="alert">
              {dateError}
            </p>
          )}
        </div>
        <PartyInput
          value={party}
          onChange={setParty}
          settings={config.settings}
          showErrors={tried}
        />
      </div>
      <button
        type="button"
        onClick={advance}
        className={`mt-5 ${PRIMARY_BUTTON_CLASS}`}
      >
        {t("seePrice")} →
      </button>
    </div>
  );
}
