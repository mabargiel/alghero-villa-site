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
import { resolveImage, type ResolvedImage } from "@/components/home/homeImage";
import { Link } from "@/i18n/navigation";
import { getHomePage } from "@/lib/sanity/queries";

const DISTANCES = [
  "supermarket",
  "townCentre",
  "oldTown",
  "beaches",
  "airport",
];

function TextLink({
  href,
  children,
}: Readonly<{ href: string; children: React.ReactNode }>) {
  return (
    <Link
      href={href}
      className="text-sm font-semibold text-[var(--brand)] hover:underline"
    >
      {children} →
    </Link>
  );
}

export default async function HomePage() {
  const [home, t, tReviews] = await Promise.all([
    getHomePage(),
    getTranslations("home"),
    getTranslations("reviews"),
  ]);

  const gallery = (home?.gallery ?? [])
    .map((image) => resolveImage(image))
    .filter((image): image is ResolvedImage => image !== null)
    .slice(0, 5);
  const reviews = tReviews.raw("items") as Review[];

  return (
    <main className="bg-white text-[var(--foreground)]">
      <HeroSection
        poster={resolveImage(home?.heroDesktopPoster)}
        mobile={resolveImage(home?.heroMobile, "50% 0%")}
        videoUrl={home?.heroVideoUrl}
        videoUrlLight={home?.heroVideoLightUrl}
      />

      <HighlightsStrip />

      <SplitSection
        sectionEyebrow={t("spacesEyebrow")}
        eyebrow={t("verandasEyebrow")}
        title={t("verandasTitle")}
        body={t("verandasBody")}
        image={resolveImage(home?.verandas)}
        imageSide="left"
        imageAspect="square"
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
        eyebrow={t("villaEyebrow")}
        title={t("villaTitle")}
        body={t("villaBody")}
        image={resolveImage(home?.villa)}
        imageSide="right"
        tone="cream"
        action={
          <Link
            href="/villa"
            className="inline-flex rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-hover)]"
          >
            {t("villaLink")} →
          </Link>
        }
      />

      <SplitSection
        eyebrow={t("gardenEyebrow")}
        title={t("gardenTitle")}
        body={t("gardenBody")}
        image={resolveImage(home?.garden, "50% 10%")}
        imageSide="left"
        imageAspect="square"
      />

      <GalleryStrip images={gallery} />

      <SplitSection
        eyebrow={t("beachesEyebrow")}
        title={t("beachesTitle")}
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
        eyebrow={t("locationEyebrow")}
        title={t("locationTitle")}
        body={t("locationBody")}
        image={resolveImage(home?.location)}
        imageSide="right"
        action={<TextLink href="/location">{t("locationLink")}</TextLink>}
      >
        <dl className="mt-6 divide-y divide-[var(--surface)] border-y border-[var(--surface)] text-sm">
          {DISTANCES.map((key) => (
            <div key={key} className="flex justify-between gap-4 py-2.5">
              <dt>{t(`distances.${key}`)}</dt>
              <dd className="font-semibold whitespace-nowrap">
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
