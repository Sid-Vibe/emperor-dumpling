import { cookies } from "next/headers";
import { verifySessionToken, SESSION_COOKIE_NAME } from "./auth";
import { getDraftContent, getPublishedContent } from "./cms-store";
import type { SiteContent } from "./types";

export async function getActiveSiteContent(
  searchParams?: Record<string, string | string[] | undefined>
): Promise<{ content: SiteContent; isDraftPreview: boolean }> {
  const wantDraft = searchParams?.preview === "draft";
  if (wantDraft) {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (verifySessionToken(token)) {
      return { content: await getDraftContent(), isDraftPreview: true };
    }
  }
  return { content: await getPublishedContent(), isDraftPreview: false };
}
