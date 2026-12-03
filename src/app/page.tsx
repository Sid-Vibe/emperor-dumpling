import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  MapPin,
  Sparkles,
  Star,
} from "lucide-react";
import { getActiveSiteContent } from "@/lib/content-loader";
import { getActivePromotions, getFullAddress } from "@/lib/utils";
import { PublicShell } from "@/components/PublicShell";
import { MediaFrame } from "@/components/MediaFrame";
import { OrderTriggerButton } from "@/components/HeroOrderButton";
import { LunchPricingSection } from "@/components/LunchPricingSection";
import { HeroSlideshow } from "@/components/HeroSlideshow";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await getActiveSiteContent();
  return {
    title: content.settings.defaultSeoTitle,
    description: content.settings.defaultSeoDescription,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title: content.settings.defaultSeoTitle,
      description: content.settings.defaultSeoDescription,
      url: "/",
    },
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedParams = await searchParams;
  const { content, isDraftPreview } = await getActiveSiteContent(resolvedParams);
  const previewSuffix = isDraftPreview ? "?preview=draft" : "";
  const activePromos = getActivePromotions(content.promotions);
  const visibleCategories = [...content.categories]
    .filter((c) => c.visible)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const featuredHighlights = [
    {
      title: "House Shrimp Pork Mushrooms Dumpling",
      price: "$10.95",
      subtitle: "Housemade Dumplings · Steamed or Pan-Fried",
      imageUrl: "/assets/food/dumpling/house-shrimp-pork-mushrooms-dumpling.jpg",
      href: `/menu?category=housemade-dumplings${
        isDraftPreview ? "&preview=draft" : ""
      }`,
      cropMode: "plate-circle" as const,
    },
    {
      title: "Soup Pork Bun (4 Pieces)",
      price: "$10.50",
      subtitle: "Steamed Dim Sum & Bamboo Baskets",
      imageUrl: "/assets/food/dim-sum/soup-pork-bun.jpg",
      href: `/menu?category=appetizers${
        isDraftPreview ? "&preview=draft" : ""
      }`,
      cropMode: "plate-circle" as const,
    },
    {
      title: "Taiwanese Beef Noodle or Rice Noodle",
      price: "$17.95",
      subtitle: "Comforting Broth & Tender Braised Beef",
      imageUrl:
        "/assets/food/soups-noodle/taiwanese-beef-noodle-or-rice-noodle.jpg",
      href: `/menu?category=soup-noodles${
        isDraftPreview ? "&preview=draft" : ""
      }`,
      cropMode: "plate-circle" as const,
    },
    {
      title: "House Fried Rice",
      price: "$16.95",
      subtitle: "Wok-Tossed Rice & Over-Rice Favorites",
      imageUrl: "/assets/food/fried-rice/house-fried-rice.jpg",
      href: `/menu?category=fried-rice${
        isDraftPreview ? "&preview=draft" : ""
      }`,
      cropMode: "plate-tight" as const,
    },
  ];

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://emperor-dumpling.com";

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: content.settings.brandName,
    url: siteUrl,
    servesCuisine: "Chinese",
    description: content.settings.defaultSeoDescription,
    subOrganization: content.locations.map((loc) => ({
      "@type": "Restaurant",
      name: `${content.settings.brandName} — ${loc.name}`,
      url: `${siteUrl}/locations/${loc.slug}`,
      address: {
        "@type": "PostalAddress",
        streetAddress: loc.address,
        addressLocality: "New York",
        addressRegion: "NY",
        addressCountry: "US",
      },
      ...(loc.phone ? { telephone: loc.phone } : {}),
    })),
  };

  return (
    <PublicShell
      content={content}
      isDraftPreview={isDraftPreview}
      overlayHeroHeader
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {/* 1. Full-Bleed Food & Catering Hero Slideshow */}
      <HeroSlideshow
        brandName={content.settings.brandName}
        headline={content.homepage.heroHeadline}
        subheadline={content.homepage.heroSubheadline}
        primaryCta={content.homepage.heroPrimaryCta}
        secondaryCta={content.homepage.heroSecondaryCta}
        customHeroImageUrl={content.homepage.heroImageUrl}
        previewSuffix={previewSuffix}
      />

      {/* Active Non-Intrusive Promotional Bar (Auto-expires after endDate) */}
      {activePromos.length > 0 && (
        <section
          aria-label="Current Promotions"
          className="border-b border-[#B88E44]/40 bg-[#8B1E1E] text-white"
        >
          <div className="editorial-container flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5 text-sm">
              <Sparkles className="h-4 w-4 shrink-0 text-[#D4AF6A]" />
              <span className="font-semibold uppercase tracking-wider text-[#FAF3E3]">
                {activePromos[0].badgeText || activePromos[0].categoryLabel}:
              </span>
              <span>
                {activePromos[0].title}
                {activePromos[0].priceHighlight
                  ? ` · ${activePromos[0].priceHighlight}`
                  : ""}
              </span>
            </div>
            <Link
              href={activePromos[0].ctaUrl || `/menu${previewSuffix}`}
              className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF3E3] underline underline-offset-4 hover:text-white"
            >
              {activePromos[0].ctaLabel || "Learn More"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      )}

      {/* 2. Featured Plate Cutouts & View Menu Strip (Clean White Band Directly Under Hero) */}
      <section className="border-b border-[#E4DBCD] bg-white py-14 lg:py-16">
        <div className="editorial-container">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl">
                Featured
              </h2>
              <p className="mt-1 text-sm text-[#57534E]">
                Prepared in-house and served across five Manhattan neighborhoods.
              </p>
            </div>
            <Link
              href={`/menu${previewSuffix}`}
              className="focus-ring inline-flex items-center gap-1 rounded-lg border border-[#D8CFC0] bg-white px-4 py-2.5 text-sm font-semibold text-[#1C1917] transition hover:border-[#1C1917]"
            >
              View menu
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredHighlights.map((dish) => (
              <Link
                key={dish.title}
                href={dish.href}
                className="group flex flex-col border border-[#EAE2D5] bg-[#FAF7F2] transition hover:border-[#A31B1B]"
              >
                <MediaFrame
                  src={dish.imageUrl}
                  alt={dish.title}
                  placeholderLabel={dish.title}
                  aspectClass="aspect-[4/3]"
                  cropMode={dish.cropMode}
                />
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-[#1C1917] transition group-hover:text-[#A31B1B]">
                        {dish.title}
                      </h3>
                      <span className="shrink-0 text-sm font-bold text-[#8B1E1E]">
                        {dish.price}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#57534E]">
                      {dish.subtitle}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#A31B1B]">
                    Order on Menu
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* 5-Location Quick Order Strip */}
          <div className="mt-10 border-t border-[#EFE8DC] pt-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#8B1E1E]">
              Order Direct By Manhattan Location
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {content.locations.map((loc) => (
                <a
                  key={loc.slug}
                  href={loc.orderingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between border border-[#E4DBCD] bg-[#FAF7F2] px-4 py-3 transition hover:border-[#A31B1B] hover:bg-white"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#1C1917]">
                      {loc.name}
                    </p>
                    <p className="truncate text-xs text-[#57534E]">
                      {loc.address}
                    </p>
                  </div>
                  <span className="ml-2 inline-flex shrink-0 items-center gap-0.5 rounded-md bg-[#A31B1B] px-2.5 py-1 text-[11px] font-semibold text-white transition group-hover:bg-[#821313]">
                    Order
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Signature Food Categories */}
      <section className="py-20 lg:py-24">
        <div className="editorial-container">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E4DBCD] pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
                The Menu
              </p>
              <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917] sm:text-4xl">
                {content.homepage.categoriesHeading}
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#57534E]">
              {content.homepage.categoriesSubheading}
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleCategories.slice(0, 7).map((cat) => (
              <Link
                key={cat.id}
                href={`/menu?category=${cat.slug}${
                  isDraftPreview ? "&preview=draft" : ""
                }`}
                className="group flex flex-col border border-[#E4DBCD] bg-white transition hover:border-[#8B1E1E]"
              >
                <MediaFrame
                  src={cat.imageUrl}
                  alt={cat.imageAlt || cat.name}
                  placeholderLabel={cat.name}
                  placeholderNote="Category photo slot — upload in Admin CMS"
                  aspectClass="aspect-[4/3]"
                />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-serif-display text-2xl font-semibold text-[#1C1917] transition group-hover:text-[#8B1E1E]">
                      {cat.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                      {cat.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#8B1E1E]">
                    Explore Category
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
            <Link
              href={`/menu${previewSuffix}`}
              className="group flex flex-col justify-between border border-[#D8CFC0] bg-[#171311] p-6 text-[#FAF7F2] transition hover:border-[#B88E44]"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF6A]">
                  Complete Menu
                </p>
                <h3 className="mt-3 font-serif-display text-3xl font-semibold leading-tight text-white">
                  Pan-Fried Noodles, Fried Rice, Soups & Desserts
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#D6CFC5]">
                  Browse every photographed dish across all{" "}
                  {visibleCategories.length} categories with location selection.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF6A]">
                View Full Menu
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Our Housemade Difference */}
      <section className="border-t border-[#6C1414] bg-[#7A1818] py-20 text-[#FAF7F2] lg:py-24">
        <div className="editorial-container">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="border border-[#D4AF6A]/40 bg-[#641212] p-2">
                <MediaFrame
                  src={content.homepage.housemadeImageUrl}
                  alt={content.homepage.housemadeImageAlt}
                  placeholderLabel="Housemade Dumplings Craftsmanship"
                  placeholderNote="Upload authentic dumpling kitchen or close-up photography in Admin CMS."
                  aspectClass="aspect-[4/3]"
                  darkSurface
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E9C98A]">
                {content.homepage.housemadeEyebrow}
              </p>
              <h2 className="mt-3 font-serif-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
                {content.homepage.housemadeHeading}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#F5ECEA]">
                {content.homepage.housemadeBody}
              </p>

              <div className="mt-8 space-y-5 border-t border-[#9B2C2C] pt-7">
                {content.homepage.housemadePillars.map((pillar) => (
                  <div key={pillar.title}>
                    <h3 className="font-serif-display text-xl font-semibold text-[#FAF3E3]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#EEDAD6]">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <Link
                  href={`/our-story${previewSuffix}`}
                  className="focus-ring inline-flex items-center gap-2 border border-[#E9C98A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#FAF3E3] transition hover:bg-[#FAF3E3] hover:text-[#7A1818]"
                >
                  Read Our Story
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Lunch Specials & Location-Specific Lunch Box Pricing */}
      <LunchPricingSection
        locations={content.locations}
        addons={content.addons}
        heading={content.homepage.lunchHeading}
        subheading={content.homepage.lunchSubheading}
        lunchImageUrl={content.homepage.lunchImageUrl}
        lunchImageAlt={content.homepage.lunchImageAlt}
      />

      {/* 6. Find Your Nearest Emperor Dumpling */}
      <section className="py-20 lg:py-24">
        <div className="editorial-container">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E4DBCD] pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
                Manhattan Storefronts
              </p>
              <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917] sm:text-4xl">
                {content.homepage.locationsHeading}
              </h2>
            </div>
            <Link
              href={`/locations${previewSuffix}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#8B1E1E] underline underline-offset-4 hover:text-[#6C1414]"
            >
              Find Nearest Store
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {content.locations.map((loc) => (
              <article
                key={loc.slug}
                className="group flex flex-col justify-between border border-[#E4DBCD] bg-white transition hover:border-[#8B1E1E]"
              >
                <div>
                  <MediaFrame
                    src={loc.storePhotoUrl}
                    alt={loc.storePhotoAlt}
                    placeholderLabel={`${loc.name} Storefront`}
                    aspectClass="aspect-[16/10]"
                  />
                  <div className="p-6 pb-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B88E44]">
                      {loc.neighborhoodTag}
                    </p>
                    <h3 className="mt-1 font-serif-display text-2xl font-semibold text-[#1C1917]">
                      {loc.name}
                    </h3>

                    <p className="mt-3 flex items-start gap-2 text-sm text-[#44403C]">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8B1E1E]" />
                      <span>{getFullAddress(loc)}</span>
                    </p>

                    <div className="mt-4 space-y-1 border-t border-[#EFE8DC] pt-4 text-xs text-[#57534E]">
                      <p>
                        <span className="font-semibold text-[#1C1917]">
                          Hours:{" "}
                        </span>
                        {loc.hours.trim()
                          ? loc.hours
                          : "Pending confirmation (editable in Admin)"}
                      </p>
                      <p>
                        <span className="font-semibold text-[#1C1917]">
                          Lunch Box:{" "}
                        </span>
                        From ${loc.lunchBoxPricing.classic.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#EFE8DC] p-6 pt-4">
                  <a
                    href={loc.orderingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring inline-flex flex-1 items-center justify-center gap-1.5 bg-[#8B1E1E] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#6C1414]"
                  >
                    Order Online
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={loc.mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring inline-flex items-center justify-center border border-[#E4DBCD] bg-[#FAF7F2] px-3.5 py-2.5 text-xs font-medium text-[#1C1917] transition hover:border-[#1C1917]"
                  >
                    Directions
                  </a>
                  <Link
                    href={`/locations/${loc.slug}${previewSuffix}`}
                    className="focus-ring inline-flex items-center justify-center border border-[#E4DBCD] px-3.5 py-2.5 text-xs font-medium text-[#1C1917] transition hover:border-[#1C1917]"
                  >
                    Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Catering Showcase (Featuring Tray Spread Photography) */}
      <section className="border-y border-[#E4DBCD] bg-[#F2EBE0]/70 py-20 lg:py-24">
        <div className="editorial-container">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
                Group & Corporate Dining
              </p>
              <h2 className="mt-3 font-serif-display text-3xl font-semibold text-[#1C1917] sm:text-4xl">
                {content.homepage.cateringHeading}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#44403C]">
                {content.homepage.cateringSubheading}
              </p>
              <ul className="mt-6 grid grid-cols-1 gap-2.5 text-sm text-[#1C1917] sm:grid-cols-2">
                {content.catering.eventTypes.map((ev) => (
                  <li
                    key={ev.title}
                    className="flex items-center gap-2 border border-[#E4DBCD] bg-white px-4 py-2.5"
                  >
                    <span className="h-1.5 w-1.5 bg-[#8B1E1E]" />
                    <span className="font-medium">{ev.title}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={`/catering${previewSuffix}#inquiry-form`}
                  className="focus-ring inline-flex items-center gap-2 bg-[#8B1E1E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-[#6C1414]"
                >
                  Request Catering Inquiry
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {content.catering.externalCateringUrl ? (
                  <a
                    href={content.catering.externalCateringUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring inline-flex items-center gap-2 border border-[#1C1917] bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#1C1917] transition hover:bg-[#1C1917] hover:text-white"
                  >
                    {content.catering.externalCateringLabel}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link
                    href={`/catering${previewSuffix}`}
                    className="focus-ring inline-flex items-center gap-2 border border-[#1C1917] bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#1C1917] transition hover:bg-[#1C1917] hover:text-white"
                  >
                    Explore Catering
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <MediaFrame
                src={content.homepage.cateringImageUrl}
                alt={content.homepage.cateringImageAlt}
                placeholderLabel="Catering Presentation"
                placeholderNote="Upload catering spread photography in Admin CMS."
                aspectClass="aspect-[4/3]"
                className="border border-[#E4DBCD]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. Verified Customer Reviews + Direct Google Review Links */}
      <section className="border-b border-[#E4DBCD] bg-white py-20">
        <div className="editorial-container">
          {content.reviews.enabled && content.reviews.items.length > 0 && (
            <>
              <div className="text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
                  Verified Feedback
                </p>
                <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917] sm:text-4xl">
                  {content.reviews.heading}
                </h2>
                <p className="mt-2 text-sm text-[#57534E]">
                  {content.reviews.subheading}
                </p>
              </div>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {content.reviews.items.map((rev) => (
                  <blockquote
                    key={rev.id}
                    className="flex flex-col justify-between border border-[#E4DBCD] bg-[#FAF7F2] p-6"
                  >
                    <p className="font-serif-display text-xl leading-relaxed text-[#1C1917]">
                      “{rev.quote}”
                    </p>
                    <footer className="mt-6 border-t border-[#E4DBCD] pt-4 text-xs text-[#57534E]">
                      <p className="font-semibold text-[#1C1917]">
                        {rev.authorName}
                      </p>
                      <p>
                        {rev.locationName} · {rev.sourceLabel}
                      </p>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </>
          )}

          {/* Drop a Google Review by Location */}
          <div
            className={`${
              content.reviews.enabled && content.reviews.items.length > 0
                ? "mt-12"
                : ""
            } border border-[#D8CFC0] bg-[#FAF7F2] p-6 sm:p-8`}
          >
            <div className="flex flex-col justify-between gap-4 border-b border-[#E4DBCD] pb-5 md:flex-row md:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
                  Share Your Visit
                </p>
                <h3 className="mt-1 font-serif-display text-2xl font-semibold text-[#1C1917] sm:text-3xl">
                  Drop a Review on Google
                </h3>
                <p className="mt-1 text-sm text-[#57534E]">
                  Select the Manhattan location you visited to go directly to
                  its Google listing and leave a review.
                </p>
              </div>
              <div className="flex items-center gap-1 text-[#B88E44]">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="h-4 w-4 fill-current" />
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {content.locations.map((loc) => (
                <a
                  key={loc.slug}
                  href={loc.googleReviewUrl || loc.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between border border-[#E4DBCD] bg-white p-4 transition hover:border-[#8B1E1E]"
                >
                  <div>
                    <p className="font-semibold text-[#1C1917] group-hover:text-[#8B1E1E]">
                      {loc.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#78716C]">
                      {loc.address}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#8B1E1E]">
                    Review on Google
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. Social Media Section (Instagram, TikTok, RedNote) */}
      <section className="py-16 lg:py-20">
        <div className="editorial-container">
          <div className="border border-[#E4DBCD] bg-white p-8 sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
                  Community
                </p>
                <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917]">
                  {content.social.sectionTitle}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                  {content.social.sectionSubtitle}
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
                {[
                  {
                    platform: "Instagram",
                    handle: content.social.instagramHandle,
                    url: content.social.instagramUrl,
                  },
                  {
                    platform: "TikTok",
                    handle: content.social.tiktokHandle,
                    url: content.social.tiktokUrl,
                  },
                  {
                    platform: "RedNote",
                    handle: content.social.rednoteHandle,
                    url: content.social.rednoteUrl,
                  },
                ].map((channel) => (
                  <div
                    key={channel.platform}
                    className="flex flex-col justify-between border border-[#E4DBCD] bg-[#FAF7F2] p-5"
                  >
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8B1E1E]">
                        {channel.platform}
                      </p>
                      <p className="mt-2 text-sm font-medium text-[#1C1917]">
                        {channel.handle}
                      </p>
                    </div>
                    {channel.url ? (
                      <a
                        href={channel.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#1C1917] underline underline-offset-4 hover:text-[#8B1E1E]"
                      >
                        Follow
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="mt-4 text-[11px] text-[#78716C]">
                        Editable link in Admin CMS
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
