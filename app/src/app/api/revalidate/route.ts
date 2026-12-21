import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { AVAILABILITY_TAG } from "@/lib/availability";

export async function POST(request: NextRequest) {
  const secret = request.headers.get("x-sanity-secret");

  if (secret !== process.env.SANITY_REVALIDATE_SECRET) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  revalidatePath("/", "layout");
  revalidateTag("pricing", "max");
  revalidateTag(AVAILABILITY_TAG, "max");

  return NextResponse.json({ revalidated: true });
}
