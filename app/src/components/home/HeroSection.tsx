import { MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import CheckAvailabilityButton from "@/components/CheckAvailabilityButton";
import HeroMedia from "@/components/HeroMedia";
import LogoMark from "@/components/LogoMark";
import type { ResolvedImage } from "./homeImage";

type HeroSectionProps = Readonly<{
  photos: ResolvedImage[];
  mobile: ResolvedImage | null;
  videoUrl?: string | null;
  videoUrlLight?: string | null;
}>;

export default async function HeroSection({
  photos,
  mobile,
  videoUrl,
  videoUrlLight,
}: HeroSectionProps) {
  const t = await getTranslations("home");

  return (
    <section className="relative isolate flex min-h-[max(100svh,600px)] w-full flex-col overflow-hidden bg-[var(--deep-olive)]">
      <HeroMedia
        photos={photos}
        mobile={mobile}
        videoUrl={videoUrl}
        videoUrlLight={videoUrlLight}
      />
      <div
        className="hero-text-scrim pointer-events-none absolute inset-0"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-4 pt-28 pb-6 text-center text-white md:justify-center md:px-6 md:pt-28">
        <h1>
          <span className="sr-only">Villa Monte Calvia</span>
          {/* The filter sits on a wrapper: on the masked element itself the mask
              would cut the shadow off. */}
          <span className="block [filter:var(--hero-logo-shadow)]">
            <LogoMark className="w-[min(72vw,20rem)] md:w-[min(34rem,72svh)]" />
          </span>
        </h1>
        <p className="hero-text-shadow mt-6 flex items-center justify-center gap-2 text-sm font-bold tracking-[0.2em] uppercase md:mt-8 md:text-xl md:tracking-[0.28em]">
          <MapPin
            className="h-5 w-5 shrink-0 md:h-6 md:w-6"
            aria-hidden="true"
          />
          {t("heroLocation")}
        </p>
        <p className="hero-text-shadow mt-3 font-serif text-[length:min(1.75rem,7.5vw)] leading-tight font-medium text-balance italic md:text-4xl">
          {t("heroTitle")}
        </p>

        <div className="mt-auto flex w-full flex-col items-center gap-3 md:mt-10 md:w-auto">
          <CheckAvailabilityButton className="w-full rounded-xl bg-[var(--accent-warm)] px-8 py-4 text-lg font-semibold text-[var(--deep-olive)] shadow-[0_16px_34px_-12px_rgba(0,0,0,0.5)] transition hover:-translate-y-0.5 hover:bg-[var(--accent-warm-hover)] md:w-auto md:py-3" />
          <p className="hero-text-shadow text-sm">{t("heroRating")}</p>
        </div>
      </div>

      <a
        href="#highlights"
        aria-label={t("scrollAria")}
        className="hero-scroll-indicator relative z-10 mx-auto mb-6 flex flex-col items-center gap-2 text-xs font-semibold tracking-[0.3em] text-white uppercase md:mb-8"
      >
        {t("scrollLabel")}
        <span className="flex h-11 w-7 items-start justify-center rounded-full border border-white/80 bg-black/30">
          <span className="hero-scroll-dot mt-2 h-2 w-2 rounded-full bg-white" />
        </span>
      </a>
    </section>
  );
}
