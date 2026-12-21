import { getPricingConfig } from "@/lib/sanity/queries";
import { parseBusyRanges } from "./ical";
import { blocksToRanges, mergeRanges, type BusyRange } from "./ranges";

export const AVAILABILITY_TAG = "availability";
const REVALIDATE_SECONDS = 600;

type FeedResult = { busy: BusyRange[]; verified: boolean };

/**
 * Reads the Hospitable export. `fresh` bypasses the data cache (used on submit).
 * A failed read reports `verified: false`; with the data cache, a failed
 * background revalidation keeps serving the last good copy instead.
 */
export async function readFeed({
  fresh = false,
}: { fresh?: boolean } = {}): Promise<FeedResult> {
  const url = process.env.HOSPITABLE_ICAL_URL;
  if (!url) return { busy: [], verified: false };
  try {
    const response = await fetch(
      url,
      fresh
        ? { cache: "no-store" }
        : {
            next: { revalidate: REVALIDATE_SECONDS, tags: [AVAILABILITY_TAG] },
          },
    );
    if (!response.ok) throw new Error(`status ${response.status}`);
    return { busy: parseBusyRanges(await response.text()), verified: true };
  } catch (error) {
    // Never log the URL or the body: both are sensitive.
    console.error(
      "[availability] feed read failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return { busy: [], verified: false };
  }
}

export async function getAvailability({
  fresh = false,
  includeBlocks = true,
}: { fresh?: boolean; includeBlocks?: boolean } = {}) {
  const [feed, config] = await Promise.all([
    readFeed({ fresh }),
    includeBlocks ? getPricingConfig() : Promise.resolve(null),
  ]);
  const blocks = config ? blocksToRanges(config.blocks) : [];
  return {
    busy: mergeRanges([...feed.busy, ...blocks]),
    verified: feed.verified,
    updatedAt: new Date().toISOString(),
  };
}
