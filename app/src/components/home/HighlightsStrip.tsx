import {
  BedDouble,
  Home,
  Snowflake,
  Sun,
  UtensilsCrossed,
  Volleyball,
  type LucideIcon,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SHOW_RELAXATION_AREA_NEW } from "@/config/features";
import NewBadge from "./NewBadge";

const HIGHLIGHTS: Array<{ key: string; icon: LucideIcon; isNew?: boolean }> = [
  { key: "relaxationArea", icon: Sun, isNew: true },
  { key: "airConditioning", icon: Snowflake },
  { key: "bedroomsBathrooms", icon: BedDouble },
  { key: "wholeVilla", icon: Home },
  { key: "gazebo", icon: UtensilsCrossed },
  { key: "sportsCourt", icon: Volleyball },
];

export default async function HighlightsStrip() {
  const t = await getTranslations("home.highlights");

  return (
    <section
      id="highlights"
      aria-label={t("label")}
      className="scroll-mt-[-144px] bg-[var(--background)]"
    >
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 md:grid-cols-3 md:gap-6 md:px-6 md:py-7 lg:grid-cols-6">
        {HIGHLIGHTS.map(({ key, icon: Icon, isNew }) => (
          <li
            key={key}
            className="flex items-center gap-3 text-sm leading-snug"
          >
            <Icon
              className="h-5 w-5 shrink-0 text-[var(--brand)]"
              aria-hidden="true"
            />
            <span className="flex flex-col items-start gap-1 text-[var(--foreground)]">
              {t(key)}
              {isNew && SHOW_RELAXATION_AREA_NEW && <NewBadge />}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
