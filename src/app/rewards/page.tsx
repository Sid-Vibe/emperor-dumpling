import type { Metadata } from "next";
import Link from "next/link";
import { Award } from "lucide-react";
import { getActiveSiteContent } from "@/lib/content-loader";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await getActiveSiteContent();
  return {
    title: content.rewards.seoTitle,
    description: content.rewards.seoDescription,
    alternates: { canonical: "/rewards" },
  };
}

export default async function RewardsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { content, isDraftPreview } = await getActiveSiteContent(params);
  const previewSuffix = isDraftPreview ? "?preview=draft" : "";

  return (
    <PublicShell content={content} isDraftPreview={isDraftPreview}>
      <section className="border-b border-[#E4DBCD] bg-[#FAF7F2] py-16">
        <div className="editorial-container max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
            Guest Loyalty
          </p>
          <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#1C1917] sm:text-5xl">
            {content.rewards.heroTitle}
          </h1>
          <p className="mt-4 text-lg text-[#44403C]">
            {content.rewards.heroSubtitle}
          </p>

          <div className="mt-6 border border-dashed border-[#B88E44] bg-[#FAF3E3] p-4 text-sm text-[#7C591A]">
            {content.rewards.statusNote}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="editorial-container max-w-4xl">
          <div className="grid gap-6 md:grid-cols-3">
            {content.rewards.benefits.map((b) => (
              <div
                key={b.title}
                className="border border-[#E4DBCD] bg-white p-6"
              >
                <Award className="h-5 w-5 text-[#8B1E1E]" />
                <h2 className="mt-3 font-serif-display text-2xl font-semibold text-[#1C1917]">
                  {b.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                  {b.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href={
                content.rewards.ctaUrl.startsWith("/")
                  ? `${content.rewards.ctaUrl}${previewSuffix}`
                  : content.rewards.ctaUrl
              }
              className="inline-flex items-center bg-[#8B1E1E] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#6C1414]"
            >
              {content.rewards.ctaLabel}
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center border border-[#1C1917] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#1C1917]"
            >
              Edit Rewards in Admin CMS
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
