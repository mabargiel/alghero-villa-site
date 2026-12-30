"use client";

import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

export type Review = { quote: string; author: string; source: string };

const STARS = [1, 2, 3, 4, 5];

export default function ReviewsCarousel({
  reviews,
}: Readonly<{ reviews: Review[] }>) {
  const t = useTranslations("reviews");
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(Number((entry.target as HTMLElement).dataset.index));
          }
        }
      },
      { root: track, threshold: 0.6 },
    );
    track.querySelectorAll("li").forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [reviews.length]);

  function scrollByCard(direction: 1 | -1) {
    const track = trackRef.current;
    const card = track?.querySelector("li");
    if (!track || !card) return;
    track.scrollBy({
      left: direction * (card.getBoundingClientRect().width + 16),
      behavior: "smooth",
    });
  }

  function goTo(index: number) {
    const card = trackRef.current?.querySelectorAll("li")[index];
    card?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "start",
    });
  }

  return (
    <section className="bg-[var(--background)]">
      <div className="mx-auto max-w-6xl py-12 md:py-14">
        <div className="flex flex-col gap-2 px-4 md:flex-row md:items-end md:justify-between md:px-6">
          <SectionHeading title={t("eyebrow")} />
          <p className="text-base font-semibold text-[var(--foreground)]">
            {t("rating")}
          </p>
        </div>

        <section aria-label={t("regionLabel")}>
          <ul
            ref={trackRef}
            className="mt-5 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto scroll-smooth px-4 pb-8 [scrollbar-width:none] md:scroll-px-6 md:px-6"
          >
            {reviews.map((review, index) => (
              <li
                key={review.author}
                data-index={index}
                className="flex w-[85%] shrink-0 snap-start flex-col justify-between rounded-xl border border-[var(--surface-strong)] bg-white p-6 shadow-[0_18px_40px_-32px_rgba(20,20,20,0.5)] md:w-[calc((100%-2rem)/2.5)]"
              >
                <div>
                  <div
                    className="flex gap-1 text-[var(--star)]"
                    aria-hidden="true"
                  >
                    {STARS.map((star) => (
                      <Star key={star} className="h-6 w-6 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-4 text-lg leading-relaxed text-[var(--foreground)]">
                    “{review.quote}”
                  </blockquote>
                </div>
                <p className="mt-6 text-base text-[var(--muted)]">
                  <span className="font-semibold text-[var(--foreground)]">
                    {review.author}
                  </span>{" "}
                  · {review.source}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex items-center justify-center gap-2 px-4 md:justify-end md:px-6">
          <div className="flex gap-3.5 md:hidden">
            {reviews.map((review, index) => (
              <button
                key={review.author}
                type="button"
                onClick={() => goTo(index)}
                aria-label={t("goTo", { number: index + 1 })}
                aria-current={active === index || undefined}
                className={`h-2.5 w-2.5 rounded-full transition ${
                  active === index
                    ? "bg-[var(--brand)]"
                    : "border border-[var(--muted)] bg-white"
                }`}
              />
            ))}
          </div>
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label={t("previous")}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--muted)] bg-white text-[var(--foreground)] transition hover:border-[var(--brand)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label={t("next")}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--muted)] bg-white text-[var(--foreground)] transition hover:border-[var(--brand)]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
