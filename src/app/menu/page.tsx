import type { Metadata } from "next";
import { getActiveSiteContent } from "@/lib/content-loader";
import { getSiteUrl } from "@/lib/seo";
import { PublicShell } from "@/components/PublicShell";
import { InteractiveMenuClient } from "@/components/InteractiveMenuClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: "Menu & Prices | Dumplings, Noodles & More | Emperor Dumpling",
  },
  description:
    "Explore Housemade Dumplings, soup noodles, rice bowls, entrées, cold drinks, and lunch specials across five Manhattan locations.",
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

  const siteUrl = getSiteUrl();
  const visibleCategories = [...content.categories]
    .filter((c) => c.visible)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const menuJsonLd = {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: "Emperor Dumpling Menu",
    url: `${siteUrl}/menu`,
    hasMenuSection: visibleCategories.map((cat) => {
      const catItems = content.menuItems
        .filter((item) => item.visible && item.categoryId === cat.id)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      return {
        "@type": "MenuSection",
        name: cat.name,
        ...(cat.description ? { description: cat.description } : {}),
        hasMenuItem: catItems.map((item) => ({
          "@type": "MenuItem",
          name: item.name,
          ...(item.description ? { description: item.description } : {}),
          ...(item.basePrice != null
            ? {
                offers: {
                  "@type": "Offer",
                  price: item.basePrice.toFixed(2),
                  priceCurrency: "USD",
                },
              }
            : {}),
        })),
      };
    }),
  };

  return (
    <PublicShell content={content} isDraftPreview={isDraftPreview}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(menuJsonLd) }}
      />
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
