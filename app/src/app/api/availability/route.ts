import { getAvailability } from "@/lib/availability";

export const dynamic = "force-dynamic";

const ALLOWED_ORIGIN_RE =
  /^(https:\/\/[a-z0-9-]+\.sanity\.studio|http:\/\/localhost:3333)$/;

function corsHeaders(origin: string | null): Record<string, string> {
  if (!origin || !ALLOWED_ORIGIN_RE.test(origin)) return {};
  return { "Access-Control-Allow-Origin": origin, Vary: "Origin" };
}

/**
 * Busy night ranges only — never guest data. `?source=feed` leaves out the CMS
 * blocks, for the Studio calendar, which shows blocks itself.
 */
export async function GET(request: Request) {
  const feedOnly = new URL(request.url).searchParams.get("source") === "feed";
  const { busy, updatedAt } = await getAvailability({
    includeBlocks: !feedOnly,
  });
  return Response.json(
    { busy, updatedAt },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=60",
        ...corsHeaders(request.headers.get("origin")),
      },
    },
  );
}

export function OPTIONS(request: Request) {
  return new Response(null, {
    status: 204,
    headers: {
      ...corsHeaders(request.headers.get("origin")),
      "Access-Control-Allow-Methods": "GET",
    },
  });
}
