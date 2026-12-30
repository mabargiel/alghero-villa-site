import { urlFor } from "@/lib/sanity/image";
import type { HomeImage } from "@/lib/sanity/queries";

export type ResolvedImage = {
  url: string;
  alt: string;
  width: number;
  height: number;
  objectPosition: string;
  /** Tiny blurred preview, shown until the photo has loaded. */
  blur?: string;
};

/**
 * Sanity serves the original (≤ 2000 px); next/image then resizes and converts
 * to WebP/AVIF per screen. The hotspot set in Studio becomes the CSS focus point.
 */
export function resolveImage(
  image: HomeImage | null | undefined,
  fallbackPosition = "50% 50%",
): ResolvedImage | null {
  const asset = image?.image?.asset;
  if (!image || !asset?.url) return null;
  const dimensions = asset.metadata?.dimensions;
  const hotspot = image.image.hotspot;
  return {
    url: urlFor(image.image).auto("format").quality(85).url(),
    alt: image.altText ?? "",
    width: dimensions?.width ?? 1600,
    height: dimensions?.height ?? 1200,
    objectPosition: hotspot
      ? `${Math.round(hotspot.x * 100)}% ${Math.round(hotspot.y * 100)}%`
      : fallbackPosition,
    blur: asset.metadata?.lqip,
  };
}

/** Resolves a Studio photo list, skipping entries without an uploaded file. */
export function resolveImages(
  images: HomeImage[] | null | undefined,
): ResolvedImage[] {
  return (images ?? [])
    .map((image) => resolveImage(image))
    .filter((image) => image !== null);
}
