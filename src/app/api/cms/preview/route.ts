import { cookies, draftMode } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawPath = url.searchParams.get("path") || "/";
  const safePath =
    rawPath.startsWith("/") && !rawPath.startsWith("//") ? rawPath : "/";
  const disable = url.searchParams.get("disable") === "1";

  const dm = await draftMode();
  if (disable) {
    dm.disable();
    return NextResponse.redirect(new URL(safePath, url.origin));
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (verifySessionToken(token)) {
    dm.enable();
  }

  return NextResponse.redirect(new URL(safePath, url.origin));
}
