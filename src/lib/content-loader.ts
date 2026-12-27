import { cookies, draftMode } from "next/headers";
import { verifySessionToken, SESSION_COOKIE_NAME } from "./auth";
import { getDraftContent, getPublishedContent } from "./cms-store";
import type { SiteContent } from "./types";

export async function getActiveSiteContent(): Promise<{
  content: SiteContent;
  isDraftPreview: boolean;
}> {
  try {
    const dm = await draftMode();
    if (dm.isEnabled) {
      const cookieStore = await cookies();
      const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
      if (verifySessionToken(token)) {
        return { content: await getDraftContent(), isDraftPreview: true };
      }
    }
  } catch {
    // Prerender / build context without request scope
  }
  return { content: await getPublishedContent(), isDraftPreview: false };
}
