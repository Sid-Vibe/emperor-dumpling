import type { Metadata } from "next";
import { getActiveSiteContent } from "@/lib/content-loader";
import { PublicShell } from "@/components/PublicShell";
import { InteractiveMenuClient } from "@/components/InteractiveMenuClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Menu & Location Pricing | Housemade Dumplings NYC",
  description:
    "Explore Housemade Dumplings, soup noodles, rice bowls, Chinese entrées, and customizable lunch boxes across five Manhattan locations.",
  alternates: { canonical: "/menu" },
};

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { content, isDraftPreview } = await getActiveSiteContent(params);
  const initialLocationSlug =
    typeof params.location === "string" ? params.location : undefined;
  const initialCategorySlug =
    typeof params.category === "string" ? params.category : undefined;

  return (
    <PublicShell content={content} isDraftPreview={isDraftPreview}>
      <section className="border-b border-[#E4DBCD] bg-[#FAF7F2] py-14">
        <div className="editorial-container">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
            Emperor Dumpling Menu
          </p>
          <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#1C1917] sm:text-5xl">
            Freshly Prepared Menu by Location
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#44403C]">
            Select your preferred Manhattan storefront below to see
            location-specific pricing and launch your online order.
          </p>
        </div>
      </section>

      <InteractiveMenuClient
        content={content}
        initialLocationSlug={initialLocationSlug}
        initialCategorySlug={initialCategorySlug}
      />
    </PublicShell>
  );
}
