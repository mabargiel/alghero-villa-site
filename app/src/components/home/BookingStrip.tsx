import { MessageCircle } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import CheckAvailabilityButton from "@/components/CheckAvailabilityButton";
import { WHATSAPP_URL } from "@/lib/contactInfo";
import type { ResolvedImage } from "./homeImage";

export default async function BookingStrip({
  hostPhoto,
}: Readonly<{ hostPhoto: ResolvedImage | null }>) {
  const t = await getTranslations("home");

  return (
    <section className="bg-[var(--brand)] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 md:flex-row md:items-center md:justify-between md:px-6 md:py-14">
        <div>
          <h2 className="font-serif text-3xl leading-tight italic md:text-4xl">
            {t("bookingTitle")}
          </h2>
          <div className="mt-4 flex items-center gap-3">
            {hostPhoto && (
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-white/80">
                <Image
                  src={hostPhoto.url}
                  alt={t("hostAlt")}
                  fill
                  sizes="48px"
                  className="object-cover"
                  style={{ objectPosition: hostPhoto.objectPosition }}
                />
              </span>
            )}
            <p className="text-sm text-white/85">{t("bookingHost")}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <CheckAvailabilityButton className="flex-1 rounded-xl bg-[var(--background)] px-6 py-3 text-base font-semibold whitespace-nowrap text-[var(--brand)] transition hover:bg-white md:flex-none" />
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/70 px-6 py-3 text-base font-semibold whitespace-nowrap transition hover:bg-white/10 md:flex-none"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
