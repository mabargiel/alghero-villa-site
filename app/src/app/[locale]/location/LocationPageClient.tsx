"use client";

import { type ReactNode, useCallback, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import Reveal from "@/components/Reveal";
import CtaSection from "@/components/CtaSection";
import FloatingBookingCTA from "@/components/FloatingBookingCTA";
import {
  beaches,
  towns,
  archaeology,
  nature,
  dayTrips,
  diving,
  SECTION_IDS,
  type LocationItem,
} from "@/data/location-data";
import type { LocationImageSet, MediaImage } from "@/lib/sanity/queries";
import { urlFor } from "@/lib/sanity/image";
import LocationSectionNav from "./LocationSectionNav";
import LocationHorizontalNav from "./LocationHorizontalNav";
import LocationCard from "./LocationCard";
import FeaturedLocationCard from "./FeaturedLocationCard";
import LocationMap from "./LocationMap";
import BeachTags from "./BeachTags";
import BottomSheet from "./BottomSheet";

type LocationPageClientProps = Readonly<{
  imagesByCategory: Record<string, LocationImageSet[] | undefined>;
}>;

function getFirstImage(
  sets: LocationImageSet[] | undefined,
  locationId: string,
): MediaImage | undefined {
  const set = sets?.find((s) => s.locationKey === locationId);
  return set?.images?.[0];
}

const SECTION_CLASS = "mx-auto max-w-6xl px-6 pt-16 pb-10";
const DENSE_GRID =
  "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4";
const WIDE_GRID = "grid grid-cols-1 gap-5 md:grid-cols-2";

function CategorySection({
  id,
  title,
  intro,
  children,
}: Readonly<{
  id: string;
  title: string;
  intro: string;
  children: ReactNode;
}>) {
  return (
    <section id={id} className={SECTION_CLASS}>
      <Reveal anchorId={id}>
        <h2 className="text-3xl font-semibold md:text-4xl">{title}</h2>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-[var(--muted)]">
          {intro}
        </p>
      </Reveal>
      {children}
    </section>
  );
}

function SubgroupHeading({
  first,
  children,
}: Readonly<{ first?: boolean; children: ReactNode }>) {
  return (
    <Reveal>
      <h3
        className={`${first ? "mt-10" : "mt-12"} mb-5 text-lg font-medium tracking-wide text-[var(--foreground)]/60 uppercase`}
      >
        {children}
      </h3>
    </Reveal>
  );
}

export default function LocationPageClient({
  imagesByCategory,
}: LocationPageClientProps) {
  const t = useTranslations("location");
  const [sheetItem, setSheetItem] = useState<LocationItem | null>(null);
  const [sheetImage, setSheetImage] = useState<MediaImage | undefined>(
    undefined,
  );

  const openSheet = useCallback((item: LocationItem, image?: MediaImage) => {
    setSheetItem(item);
    setSheetImage(image);
  }, []);
  const closeSheet = useCallback(() => setSheetItem(null), []);

  function renderGrid(
    category: string,
    items: LocationItem[],
    className: string,
  ) {
    if (items.length === 0) return null;
    return (
      <Reveal>
        <div className={className}>
          {items.map((item) => {
            const image = getFirstImage(imagesByCategory[category], item.id);
            return (
              <LocationCard
                key={item.id}
                item={item}
                image={image}
                onTap={() => openSheet(item, image)}
              />
            );
          })}
        </div>
      </Reveal>
    );
  }

  const navItems = [
    { id: SECTION_IDS.beaches, label: t("sectionBeaches") },
    { id: SECTION_IDS.towns, label: t("sectionTowns") },
    { id: SECTION_IDS.archaeology, label: t("sectionArchaeology") },
    { id: SECTION_IDS.nature, label: t("sectionNature") },
    { id: SECTION_IDS.dayTrips, label: t("sectionDayTrips") },
    { id: SECTION_IDS.diving, label: t("sectionDiving") },
  ];

  const algheroBeaches = beaches.filter((b) => b.subgroup === "alghero");
  const southBeaches = beaches.filter((b) => b.subgroup === "south");
  const nearbyBeaches = beaches.filter((b) => b.subgroup === "nearby");

  const algheroFeatured = algheroBeaches.filter((b) => b.featured);
  const algheroRegular = algheroBeaches.filter((b) => !b.featured);
  const nearbyFeatured = nearbyBeaches.filter((b) => b.featured);
  const nearbyRegular = nearbyBeaches.filter((b) => !b.featured);

  // Split regular cards into chunks interleaved between featured cards
  const regularPerChunk =
    algheroFeatured.length > 0
      ? Math.ceil(algheroRegular.length / algheroFeatured.length)
      : algheroRegular.length;

  // Nature: Grotta di Nettuno featured, rest regular
  const natureFeatured = nature.find((n) => n.featured);
  const natureRegular = nature.filter((n) => !n.featured);

  return (
    <>
      {/* Horizontal nav — visible immediately after SubpageHeader */}
      <LocationHorizontalNav items={navItems} ariaLabel={t("sectionNavAria")} />

      {/* Sticky side nav — appears after scrolling past horizontal nav */}
      <LocationSectionNav
        items={navItems}
        ariaLabel={t("sectionNavAria")}
        hideUntilPastId="location-horizontal-nav"
      />

      <CategorySection
        id={SECTION_IDS.beaches}
        title={t("sectionBeaches")}
        intro={t("beachesIntro")}
      >
        <SubgroupHeading first>{t("subgroupAlghero")}</SubgroupHeading>

        {/* Featured cards interspersed with regular card grids */}
        {algheroFeatured.map((feat, i) => (
          <div key={feat.id}>
            <Reveal>
              <div className={i === 0 ? "mb-6" : "my-6"}>
                <FeaturedLocationCard
                  item={feat}
                  image={getFirstImage(imagesByCategory.beaches, feat.id)}
                />
              </div>
            </Reveal>
            {renderGrid(
              "beaches",
              algheroRegular.slice(
                i * regularPerChunk,
                (i + 1) * regularPerChunk,
              ),
              DENSE_GRID,
            )}
          </div>
        ))}

        {southBeaches.length > 0 && (
          <>
            <SubgroupHeading>{t("subgroupSouth")}</SubgroupHeading>
            {renderGrid("beaches", southBeaches, DENSE_GRID)}
          </>
        )}

        <SubgroupHeading>{t("subgroupNearby")}</SubgroupHeading>
        {nearbyFeatured.map((feat) => (
          <Reveal key={feat.id}>
            <div className="mb-6">
              <FeaturedLocationCard
                item={feat}
                image={getFirstImage(imagesByCategory.beaches, feat.id)}
              />
            </div>
          </Reveal>
        ))}
        {renderGrid("beaches", nearbyRegular, DENSE_GRID)}
      </CategorySection>

      <CategorySection
        id={SECTION_IDS.towns}
        title={t("sectionTowns")}
        intro={t("townsIntro")}
      >
        {renderGrid("towns", towns, `mt-8 ${WIDE_GRID}`)}
      </CategorySection>

      <CategorySection
        id={SECTION_IDS.archaeology}
        title={t("sectionArchaeology")}
        intro={t("archaeologyIntro")}
      >
        {renderGrid(
          "archaeology",
          archaeology,
          "mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4",
        )}
      </CategorySection>

      <CategorySection
        id={SECTION_IDS.nature}
        title={t("sectionNature")}
        intro={t("natureIntro")}
      >
        {natureFeatured && (
          <Reveal>
            <div className="mt-8 mb-6">
              <FeaturedLocationCard
                item={natureFeatured}
                image={getFirstImage(
                  imagesByCategory.nature,
                  natureFeatured.id,
                )}
              />
            </div>
          </Reveal>
        )}
        {renderGrid("nature", natureRegular, DENSE_GRID)}
      </CategorySection>

      <CategorySection
        id={SECTION_IDS.dayTrips}
        title={t("sectionDayTrips")}
        intro={t("dayTripsIntro")}
      >
        {renderGrid("dayTrips", dayTrips, `mt-8 ${WIDE_GRID}`)}
      </CategorySection>

      <CategorySection
        id={SECTION_IDS.diving}
        title={t("sectionDiving")}
        intro={t("divingIntro")}
      >
        {renderGrid("diving", diving, `mt-8 ${WIDE_GRID}`)}
      </CategorySection>

      <section id={SECTION_IDS.map} className={SECTION_CLASS}>
        <Reveal anchorId={SECTION_IDS.map}>
          <LocationMap />
        </Reveal>
      </section>

      <CtaSection namespace="location" id="location-natural-cta" />

      {/* Mobile-only floating CTA — hides when the natural CTA is in view */}
      <FloatingBookingCTA hideWhenVisibleSelector="#location-natural-cta" />

      <BottomSheet
        open={!!sheetItem}
        onClose={closeSheet}
        ariaLabel={sheetItem?.name}
      >
        {sheetItem && (
          <div className="flex flex-col gap-4">
            {sheetImage?.image && (
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl">
                <Image
                  src={urlFor(sheetImage.image)
                    .width(1000)
                    .quality(80)
                    .auto("format")
                    .url()}
                  alt={sheetImage.altText ?? sheetItem.name}
                  fill
                  className="object-cover"
                  sizes="100vw"
                />
              </div>
            )}

            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-xl font-semibold">
                {t(`loc_${sheetItem.id}_name`)}
              </h3>
              <span className="shrink-0 text-sm text-[var(--muted)]">
                🚗 {t("driveTime", { minutes: sheetItem.driveMinutes })}
              </span>
            </div>

            <p className="text-base leading-relaxed text-[var(--foreground)]/80">
              {t(`loc_${sheetItem.id}`)}
            </p>

            {sheetItem.tags && sheetItem.tags.length > 0 && (
              <BeachTags tags={sheetItem.tags} />
            )}

            <a
              href={sheetItem.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--brand)] px-4 py-3 text-sm font-medium text-white transition hover:bg-[var(--brand-hover)]"
            >
              {t("openInMaps")} ↗
            </a>
          </div>
        )}
      </BottomSheet>
    </>
  );
}
