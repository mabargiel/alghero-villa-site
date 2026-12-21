import { getTranslations } from "next-intl/server";
import CheckAvailabilityButton from "@/components/CheckAvailabilityButton";
import HeroMedia from "@/components/HeroMedia";
import type { ResolvedImage } from "./homeImage";

type HeroSectionProps = Readonly<{
  poster: ResolvedImage | null;
  mobile: ResolvedImage | null;
  videoUrl?: string | null;
  videoUrlLight?: string | null;
}>;

export default async function HeroSection({
  poster,
  mobile,
  videoUrl,
  videoUrlLight,
}: HeroSectionProps) {
  const t = await getTranslations("home");

  return (
    <section className="relative isolate flex h-[100svh] max-h-[860px] min-h-[600px] w-full flex-col overflow-hidden bg-[var(--deep-olive)] md:h-[800px] md:max-h-none">
      <HeroMedia
        poster={poster}
        mobile={mobile}
        videoUrl={videoUrl}
        videoUrlLight={videoUrlLight}
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/5 to-black/50"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-4 pt-36 pb-8 text-center text-white md:justify-center md:px-6 md:pt-24 md:pb-16">
        <h1 className="hero-text-shadow w-full font-serif text-[length:min(2rem,7vw)] leading-tight text-balance italic sm:text-5xl md:text-7xl">
          {t("heroTitle")}
        </h1>
        <p className="hero-text-shadow mt-3 text-lg md:mt-4 md:text-2xl">
          {t("heroSubtitle")}
        </p>
        <p className="hero-text-shadow mt-3 text-xs font-semibold tracking-[0.28em] uppercase md:text-sm">
          <span className="block md:inline">{t("heroLocationPlace")}</span>
          <span className="hidden md:inline"> · </span>
          <span className="block md:inline">{t("heroLocationDistance")}</span>
        </p>

        <div className="mt-auto flex w-full flex-col items-center gap-3 md:mt-14 md:w-auto">
          <CheckAvailabilityButton className="w-full rounded-xl bg-[var(--background)] px-8 py-4 text-lg font-semibold text-[var(--brand)] shadow-[0_16px_34px_-12px_rgba(0,0,0,0.5)] transition hover:-translate-y-0.5 hover:bg-white md:w-auto md:py-3" />
          <p className="hero-text-shadow text-sm">{t("heroRating")}</p>
        </div>
      </div>
    </section>
  );
}
