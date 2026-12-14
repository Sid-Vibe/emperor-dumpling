import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import {
  getDraftContent,
  getPublishedContent,
  saveDraftContent,
} from "@/lib/cms-store";
import type { SiteContent } from "@/lib/types";

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [published, draft] = await Promise.all([
    getPublishedContent({ bypassCache: true }),
    getDraftContent(),
  ]);
  const backup = {
    exportedAt: new Date().toISOString(),
    brand: published.settings.brandName,
    published,
    draft,
  };
  return new NextResponse(JSON.stringify(backup, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="emperor-dumpling-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json"`,
    },
  });
}

export async function POST(request: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const payload = (await request.json()) as {
      published?: SiteContent;
      draft?: SiteContent;
      locations?: unknown;
    };
    const candidate = (payload.draft ||
      payload.published ||
      payload) as SiteContent;

    if (
      !candidate ||
      !Array.isArray(candidate.locations) ||
      !Array.isArray(candidate.categories) ||
      !candidate.settings
    ) {
      return NextResponse.json(
        { error: "Invalid backup JSON format." },
        { status: 400 }
      );
    }

    const restored = await saveDraftContent(candidate);
    return NextResponse.json({ draft: restored });
  } catch {
    return NextResponse.json(
      { error: "Failed to import backup file." },
      { status: 400 }
    );
  }
}
