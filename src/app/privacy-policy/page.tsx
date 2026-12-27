import type { Metadata } from "next";
import { getActiveSiteContent } from "@/lib/content-loader";
import { PublicShell } from "@/components/PublicShell";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for Emperor Dumpling.",
  alternates: { canonical: "/privacy-policy" },
};

export default async function PrivacyPolicyPage() {
  const { content, isDraftPreview } = await getActiveSiteContent();

  return (
    <PublicShell content={content} isDraftPreview={isDraftPreview}>
      <section className="py-16 lg:py-20">
        <div className="editorial-container max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
            Legal
          </p>
          <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#1C1917]">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-[#78716C]">
            Last updated: {content.settings.privacyPolicyUpdated}
          </p>
          <div className="mt-8 whitespace-pre-line border-t border-[#E4DBCD] pt-8 text-base leading-relaxed text-[#44403C]">
            {content.settings.privacyPolicyContent}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
