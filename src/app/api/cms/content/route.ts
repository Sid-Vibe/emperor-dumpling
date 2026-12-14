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
  const [draft, published] = await Promise.all([
    getDraftContent(),
    getPublishedContent({ bypassCache: true }),
  ]);
  return NextResponse.json({ draft, published });
}

export async function PUT(request: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as { content?: SiteContent };
    if (
      !body?.content ||
      !Array.isArray(body.content.locations) ||
      !Array.isArray(body.content.categories)
    ) {
      return NextResponse.json(
        { error: "Invalid site content payload." },
        { status: 400 }
      );
    }
    const saved = await saveDraftContent(body.content);
    return NextResponse.json({ draft: saved });
  } catch (err) {
    console.error("[CMS Content PUT]", err);
    return NextResponse.json(
      { error: "Failed to save draft content." },
      { status: 500 }
    );
  }
}
