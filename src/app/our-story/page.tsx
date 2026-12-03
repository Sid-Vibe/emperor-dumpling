import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getActiveSiteContent } from "@/lib/content-loader";
import { PublicShell } from "@/components/PublicShell";
import { MediaFrame } from "@/components/MediaFrame";
import { OrderTriggerButton } from "@/components/HeroOrderButton";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await getActiveSiteContent();
  return {
    title: content.story.seoTitle,
    description: content.story.seoDescription,
    alternates: { canonical: "/our-story" },
  };
}

export default async function OurStoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { content, isDraftPreview } = await getActiveSiteContent(params);
  const previewSuffix = isDraftPreview ? "?preview=draft" : "";

  return (
    <PublicShell content={content} isDraftPreview={isDraftPreview}>
      <section className="border-b border-[#E4DBCD] bg-[#FAF7F2] py-14 lg:py-20">
        <div className="editorial-container grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
              Our Story
            </p>
            <h1 className="mt-3 font-serif-display text-4xl font-semibold leading-tight text-[#1C1917] sm:text-5xl">
              {content.story.heroTitle}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-[#44403C]">
              {content.story.heroSubtitle}
            </p>
          </div>
          <div className="lg:col-span-6">
            <MediaFrame
              src={content.story.heroImageUrl}
              alt="Emperor Dumpling Housemade Dumplings Craftsmanship"
              placeholderLabel="Our Story Photography"
              placeholderNote="Upload founder, kitchen, or Housemade Dumplings craftsmanship photography in Admin CMS."
              aspectClass="aspect-[4/3]"
              className="border border-[#E4DBCD]"
              priority
            />
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="editorial-container max-w-4xl">
          <p className="font-serif-display text-2xl leading-relaxed text-[#1C1917] sm:text-3xl">
            {content.story.introParagraph}
          </p>

          <div className="mt-12 space-y-10 border-t border-[#E4DBCD] pt-10">
            {content.story.sections.map((section) => (
              <div key={section.title}>
                <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917] sm:text-3xl">
                  {section.title}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#44403C]">
                  {section.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-4 border-t border-[#E4DBCD] pt-8">
            <OrderTriggerButton label="Order Housemade Dumplings" />
            <Link
              href={`/locations${previewSuffix}`}
              className="focus-ring inline-flex items-center gap-2 border border-[#1C1917] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#1C1917] transition hover:bg-[#1C1917] hover:text-white"
            >
              Visit Our 5 Locations
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
