import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { publishDraftContent, saveDraftContent } from "@/lib/cms-store";
import type { SiteContent } from "@/lib/types";

export async function POST(request: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json().catch(() => ({}))) as {
      note?: string;
      content?: SiteContent;
    };
    const note =
      typeof body.note === "string" && body.note.trim()
        ? body.note.trim().slice(0, 120)
        : "Published from Admin CMS";

    if (
      body.content &&
      Array.isArray(body.content.locations) &&
      Array.isArray(body.content.categories)
    ) {
      await saveDraftContent(body.content);
    }

    const result = await publishDraftContent(note);

    // Revalidate all cached data and public pages immediately
    revalidateTag("cms-published", { expire: 0 });
    revalidatePath("/", "layout");
    revalidatePath("/menu");
    revalidatePath("/locations");
    revalidatePath("/catering");
    revalidatePath("/our-story");
    revalidatePath("/hiring");
    revalidatePath("/rewards");
    revalidatePath("/contact");
    revalidatePath("/privacy-policy");
    revalidatePath("/sitemap.xml");
    for (const loc of result.published.locations) {
      revalidatePath(`/locations/${loc.slug}`);
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("[CMS Publish POST]", err);
    return NextResponse.json(
      { error: "Failed to publish changes." },
      { status: 500 }
    );
  }
}
