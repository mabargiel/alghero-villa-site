"use client";

import { useTranslations } from "next-intl";
import PriceSummary from "@/components/PriceSummary";
import StageProgress from "@/components/StageProgress";
import { PRIMARY_BUTTON_CLASS } from "@/components/formStyles";
import { partySize, type Party } from "@/lib/inquiry";
import type { StayPrice } from "@/lib/pricing";
import type { BookingSettings } from "@/lib/sanity/queries";

type ReviewStageProps = Readonly<{
  stay: StayPrice;
  arrival: string;
  departure: string;
  party: Party;
  settings: BookingSettings;
  onNext: () => void;
}>;

/** Stage 2: the price for the chosen stay. */
export default function ReviewStage({
  stay,
  arrival,
  departure,
  party,
  settings,
  onNext,
}: ReviewStageProps) {
  const t = useTranslations("pricing");
  return (
    <div className="flex h-full flex-col">
      <StageProgress current={2} total={3} />
      <div className="flex-1 overflow-y-auto">
        <PriceSummary
          stay={stay}
          arrival={arrival}
          departure={departure}
          guests={partySize(party)}
          settings={settings}
        />
      </div>
      <button
        type="button"
        onClick={onNext}
        className={`mt-5 ${PRIMARY_BUTTON_CLASS}`}
      >
        {t("next")} →
      </button>
    </div>
  );
}
