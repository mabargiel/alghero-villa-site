import Image from "next/image";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { SHOW_RELAXATION_AREA_NEW } from "@/config/features";
import LucideIcon from "@/components/LucideIcon";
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

const TILE_ICON: Record<FeatureTile["key"], string> = {
  outdoorKitchen: "kitchen",
  sportsCourt: "sports",
  bedrooms: "bedrooms",
  relaxationArea: "lounger",
};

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
                className="group relative block aspect-[4/5] overflow-hidden rounded-lg bg-[var(--surface)]"
              >
                {tile.image && (
                  <Image
                    src={tile.image.url}
                    alt={tile.image.alt}
                    fill
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.05]"
                    style={{ objectPosition: tile.image.objectPosition }}
                  />
                )}
                <span
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
                  aria-hidden="true"
                />
                {tile.isNew && SHOW_RELAXATION_AREA_NEW && (
                  <NewBadge className="absolute top-3 left-3" />
                )}
                <span className="absolute inset-x-2 bottom-5 flex flex-col items-center gap-3 text-center text-white md:bottom-7">
                  <LucideIcon
                    name={TILE_ICON[tile.key]}
                    className="h-8 w-8 drop-shadow-lg md:h-9 md:w-9"
                    strokeWidth={1.4}
                  />
                  <span className="text-xs font-semibold tracking-[0.08em] uppercase drop-shadow-lg md:text-sm md:tracking-[0.14em]">
                    {t(tile.key)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {SHOW_RELAXATION_AREA_NEW && (
          <p className="mt-5 text-base text-[var(--muted)]">
            {t.rich("newForSummer", { strong: renderStrong })}
          </p>
        )}
      </div>
    </section>
  );
}
