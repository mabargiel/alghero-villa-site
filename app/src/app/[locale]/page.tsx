import { getTranslations } from "next-intl/server";
import BookingStrip from "@/components/home/BookingStrip";
import FeatureTiles from "@/components/home/FeatureTiles";
import GalleryStrip from "@/components/home/GalleryStrip";
import HeroSection from "@/components/home/HeroSection";
import HighlightsStrip from "@/components/home/HighlightsStrip";
import ReviewsCarousel, {
  type Review,
} from "@/components/home/ReviewsCarousel";
import SplitSection from "@/components/home/SplitSection";
import TextLink from "@/components/home/TextLink";
import { resolveImage, resolveImages } from "@/components/home/homeImage";
import { getHomePage } from "@/lib/sanity/queries";

const DISTANCES = [
  "supermarket",
  "townCentre",
  "oldTown",
  "beaches",
  "airport",
];

export default async function HomePage() {
  const [home, t, tReviews] = await Promise.all([
    getHomePage(),
    getTranslations("home"),
    getTranslations("reviews"),
  ]);

  const gallery = resolveImages(home?.gallery).slice(0, 5);
  const reviews = tReviews.raw("items") as Review[];

  return (
    <main className="bg-white text-[var(--foreground)]">
      <HeroSection
        photos={resolveImages(home?.heroImages)}
        mobile={resolveImage(home?.heroMobile, "50% 0%")}
        videoUrl={home?.heroVideoUrl}
        videoUrlLight={home?.heroVideoLightUrl}
      />
      <HighlightsStrip />

      <SplitSection
        title={t("verandasTitle")}
        subtitle={t("spacesEyebrow")}
        body={t("verandasBody")}
        image={resolveImage(home?.verandas)}
        imageSide="left"
        photoSize="wide"
        action={
          <TextLink href="/villa#ext-veranda">{t("verandasLink")}</TextLink>
        }
      />

      <FeatureTiles
        tiles={[
          {
            key: "outdoorKitchen",
            href: "/villa#ext-summer-kitchen",
            image: resolveImage(home?.tiles?.outdoorKitchen),
          },
          {
            key: "sportsCourt",
            href: "/villa#ext-sports-court",
            image: resolveImage(home?.tiles?.sportsCourt),
          },
          {
            key: "bedrooms",
            href: "/villa#bedrooms",
            image: resolveImage(home?.tiles?.bedrooms),
          },
          {
            key: "relaxationArea",
            href: "/villa#ext-relaxation-zone",
            image: resolveImage(home?.tiles?.relaxationArea),
            isNew: true,
          },
        ]}
      />

      <SplitSection
        title={t("villaTitle")}
        subtitle={t("villaEyebrow")}
        body={t("villaBody")}
        image={resolveImage(home?.villa)}
        imageSide="right"
        tone="cream"
        action={<TextLink href="/villa">{t("villaLink")}</TextLink>}
      />

      <SplitSection
        title={t("gardenTitle")}
        subtitle={t("gardenEyebrow")}
        body={t("gardenBody")}
        image={resolveImage(home?.garden, "50% 10%")}
        imageSide="left"
        photoSize="wide"
      />

      <GalleryStrip images={gallery} />

      <SplitSection
        title={t("beachesTitle")}
        subtitle={t("beachesEyebrow")}
        body={t("beachesBody")}
        image={resolveImage(home?.beaches)}
        imageSide="left"
        tone="cream"
        action={
          <TextLink href="/location#section-beaches">
            {t("beachesLink")}
          </TextLink>
        }
      />

      <SplitSection
        title={t("locationTitle")}
        subtitle={t("locationEyebrow")}
        body={t("locationBody")}
        image={resolveImage(home?.location)}
        imageSide="right"
        action={<TextLink href="/location">{t("locationLink")}</TextLink>}
      >
        <dl className="mt-6 divide-y divide-[var(--surface-strong)] border-y border-[var(--surface-strong)] text-base text-[var(--muted)]">
          {DISTANCES.map((key) => (
            <div key={key} className="flex justify-between gap-4 py-2.5">
              <dt>{t(`distances.${key}`)}</dt>
              <dd className="font-semibold whitespace-nowrap text-[var(--foreground)]">
                {t(`distances.${key}Time`)}
              </dd>
            </div>
          ))}
        </dl>
      </SplitSection>

      <ReviewsCarousel reviews={reviews} />

      <BookingStrip hostPhoto={resolveImage(home?.hostPhoto)} />
    </main>
  );
}
