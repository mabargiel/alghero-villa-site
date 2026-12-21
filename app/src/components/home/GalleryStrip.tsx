import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ResolvedImage } from "./homeImage";

const WIDE_ASPECT = 1.2;

export default async function GalleryStrip({
  images,
}: Readonly<{ images: ResolvedImage[] }>) {
  const t = await getTranslations("home");
  if (images.length === 0) return null;

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-6xl px-4 pb-12 md:px-6 md:pb-14">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <p className="text-xs font-semibold tracking-[0.2em] text-[var(--muted)] uppercase">
            {t("galleryEyebrow")}
          </p>
          <Link
            href="/gallery"
            className="text-sm font-semibold text-[var(--brand)] hover:underline"
          >
            {t("galleryLink")} →
          </Link>
        </div>
        {/* Phone: one swipeable row. Desktop: 7-column grid, landscape photos span 2. */}
        <ul className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-flow-dense md:grid-cols-7 md:gap-3 md:overflow-visible md:px-0 md:pb-0">
          {images.map((image) => {
            const wide = image.width / image.height >= WIDE_ASPECT;
            return (
              <li
                key={image.url}
                className={`relative h-[250px] shrink-0 snap-start overflow-hidden rounded-xl bg-[var(--surface)] ${
                  wide ? "w-[350px] md:col-span-2" : "w-[200px] md:col-span-1"
                } md:w-auto`}
              >
                <Image
                  src={image.url}
                  alt={image.alt}
                  fill
                  sizes={
                    wide
                      ? "(min-width: 768px) 30vw, 350px"
                      : "(min-width: 768px) 15vw, 200px"
                  }
                  className="object-cover"
                  style={{ objectPosition: image.objectPosition }}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
