import Image from "next/image";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { SHOW_RELAXATION_AREA_NEW } from "@/config/features";
import { Link } from "@/i18n/navigation";
import type { ResolvedImage } from "./homeImage";
import NewBadge from "./NewBadge";

export type FeatureTile = {
  key: "outdoorKitchen" | "sportsCourt" | "bedrooms" | "relaxationArea";
  href: string;
  image: ResolvedImage | null;
  isNew?: boolean;
};

function renderStrong(chunks: ReactNode) {
  return (
    <strong className="font-semibold text-[var(--brand)]">{chunks}</strong>
  );
}

export default async function FeatureTiles({
  tiles,
}: Readonly<{ tiles: FeatureTile[] }>) {
  const t = await getTranslations("home.tiles");

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-6xl px-4 pb-12 md:px-6 md:pb-14">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {tiles.map((tile) => (
            <li key={tile.key}>
              <Link
                href={tile.href}
                className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-[var(--surface)]"
              >
                {tile.image && (
                  <Image
                    src={tile.image.url}
                    alt={tile.image.alt}
                    fill
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.03]"
                    style={{ objectPosition: tile.image.objectPosition }}
                  />
                )}
                <span
                  className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
                  aria-hidden="true"
                />
                {tile.isNew && SHOW_RELAXATION_AREA_NEW && (
                  <NewBadge className="absolute top-3 left-3" />
                )}
                <span className="absolute right-3 bottom-3 left-3 text-sm font-semibold text-white md:text-base">
                  {t(tile.key)} →
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {SHOW_RELAXATION_AREA_NEW && (
          <p className="mt-4 text-sm text-[var(--muted)]">
            {t.rich("newForSummer", { strong: renderStrong })}
          </p>
        )}
      </div>
    </section>
  );
}
