import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { getActiveSiteContent } from "@/lib/content-loader";
import { INITIAL_SITE_CONTENT } from "@/lib/default-content";
import {
  buildAbsoluteTitle,
  DEFAULT_OG_IMAGE,
  getOpeningHoursSpecification,
  getSiteUrl,
  normalizeSeoTitle,
  toAbsoluteUrl,
} from "@/lib/seo";
import {
  formatPrice,
  getActivePromotions,
  getFullAddress,
  getItemPriceForLocation,
  isItemAvailableAtLocation,
  toTelHref,
} from "@/lib/utils";
import { PublicShell } from "@/components/PublicShell";
import { MediaFrame } from "@/components/MediaFrame";

export const revalidate = 3600;

export async function generateStaticParams() {
  return INITIAL_SITE_CONTENT.locations.map((loc) => ({ slug: loc.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { content } = await getActiveSiteContent();
  const loc = content.locations.find((l) => l.slug === slug);
  if (!loc) return {};

  const shareImageUrl = loc.storePhotoUrl || DEFAULT_OG_IMAGE.url;
  return {
    title: buildAbsoluteTitle(loc.seoTitle),
    description: loc.seoDescription,
    alternates: { canonical: `/locations/${loc.slug}` },
    openGraph: {
      title: normalizeSeoTitle(loc.seoTitle),
      description: loc.seoDescription,
      url: `/locations/${loc.slug}`,
      images: [
        {
          url: shareImageUrl,
          alt: loc.storePhotoAlt || DEFAULT_OG_IMAGE.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: normalizeSeoTitle(loc.seoTitle),
      description: loc.seoDescription,
      images: [shareImageUrl],
    },
  };
}

export default async function SingleLocationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { content, isDraftPreview } = await getActiveSiteContent();

  const location = content.locations.find((l) => l.slug === slug);
  if (!location) {
    notFound();
  }

  const previewSuffix = isDraftPreview ? "?preview=draft" : "";
  const activePromos = getActivePromotions(content.promotions, location.slug);
  const visibleCategories = [...content.categories]
    .filter((c) => c.visible)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const siteUrl = getSiteUrl();
  const openingHoursSpecification = getOpeningHoursSpecification(location.slug);

  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: `${content.settings.brandName} — ${location.name}`,
    url: `${siteUrl}/locations/${location.slug}`,
    image: toAbsoluteUrl(location.storePhotoUrl),
    priceRange: "$10-$20",
    servesCuisine: "Chinese",
    hasMenu: `${siteUrl}/menu`,
    geo: {
      "@type": "GeoCoordinates",
      latitude: location.coordinates.lat,
      longitude: location.coordinates.lng,
    },
    ...(openingHoursSpecification.length > 0
      ? { openingHoursSpecification }
      : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: location.address,
      addressLocality: "New York",
      addressRegion: "NY",
      ...(location.zipCode ? { postalCode: location.zipCode } : {}),
      addressCountry: "US",
    },
    ...(location.phone ? { telephone: location.phone } : {}),
    ...(location.email ? { email: location.email } : {}),
    hasMap: location.mapsDirectionsUrl,
  };

  return (
    <PublicShell content={content} isDraftPreview={isDraftPreview}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(localBusinessJsonLd),
        }}
      />

      <div className="border-b border-[#E4DBCD] bg-[#FAF7F2] py-12 lg:py-16">
        <div className="editorial-container">
          <Link
            href={`/locations${previewSuffix}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#57534E] hover:text-[#1C1917]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Manhattan Locations
          </Link>

          <div className="mt-6 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
                {location.neighborhoodTag}
              </p>
              <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#1C1917] sm:text-5xl">
                {content.settings.brandName} — {location.name}
              </h1>
              <p className="mt-4 flex items-center gap-2 text-lg text-[#44403C]">
                <MapPin className="h-5 w-5 shrink-0 text-[#8B1E1E]" />
                {getFullAddress(location)}
              </p>

              {location.introParagraph?.trim() && (
                <p className="mt-4 text-base leading-relaxed text-[#44403C]">
                  {location.introParagraph}
                </p>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={location.orderingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex items-center gap-2 bg-[#8B1E1E] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#6C1414]"
                >
                  Order Online ({location.name})
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href={location.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex items-center gap-2 border border-[#1C1917] bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#1C1917] transition hover:bg-[#1C1917] hover:text-white"
                >
                  Google Maps Directions
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Isolated Location Details */}
              <div className="mt-8 grid gap-4 border-t border-[#E4DBCD] pt-6 sm:grid-cols-2">
                <div className="flex items-start gap-2.5 text-sm">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#8B1E1E]" />
                  <div>
                    <p className="font-semibold text-[#1C1917]">
                      Operating Hours
                    </p>
                    <p className="text-[#57534E]">
                      {location.hours.trim() || "See store hours"}
                    </p>
                    {location.holidayHours.trim() && (
                      <p className="mt-1 text-xs text-[#78716C]">
                        Holiday Hours: {location.holidayHours}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#8B1E1E]" />
                    <div>
                      <p className="font-semibold text-[#1C1917]">Phone</p>
                      {location.phone.trim() ? (
                        <a
                          href={toTelHref(location.phone)}
                          className="text-[#44403C] underline"
                        >
                          {location.phone}
                        </a>
                      ) : (
                        <p className="text-[#57534E]">
                          Call store for details
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#8B1E1E]" />
                    <div>
                      <p className="font-semibold text-[#1C1917]">Email</p>
                      {location.email.trim() ? (
                        <a
                          href={`mailto:${location.email}`}
                          className="text-[#44403C] underline"
                        >
                          {location.email}
                        </a>
                      ) : (
                        <p className="text-[#57534E]">
                          info@emperor-dumpling.com
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <MediaFrame
                src={location.storePhotoUrl}
                alt={location.storePhotoAlt}
                placeholderLabel={`${location.name} Storefront Photography`}
                aspectClass="aspect-[4/3]"
                className="border border-[#E4DBCD]"
                priority
              />
            </div>
          </div>
        </div>
      </div>

      {/* Location-Specific Promotions */}
      {activePromos.length > 0 && (
        <section className="border-b border-[#E4DBCD] bg-[#8B1E1E] py-4 text-white">
          <div className="editorial-container flex flex-wrap items-center justify-between gap-3 text-sm">
            <span>
              <strong>{activePromos[0].badgeText}:</strong>{" "}
              {activePromos[0].title}
            </span>
            <a
              href={location.orderingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold uppercase tracking-wider underline"
            >
              Order Now
            </a>
          </div>
        </section>
      )}

      {/* Location-Specific Lunch Pricing & Services */}
      <section className="py-16">
        <div className="editorial-container space-y-12">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Lunch Box & Lunch Special Pricing for THIS Location */}
            <div className="border border-[#E4DBCD] bg-white p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DBCD] pb-4">
                <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917] sm:text-3xl">
                  {location.name} Lunch Box & Menu Pricing
                </h2>
                {!location.lunchBoxPricing.confirmed && (
                  <span className="border border-[#B88E44]/50 bg-[#FAF3E3] px-2.5 py-1 text-[11px] font-medium text-[#7C591A]">
                    Initial Pricing — Confirm in Admin
                  </span>
                )}
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="border border-[#E4DBCD] bg-[#FAF7F2] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
                    Classic
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-[#8B1E1E]">
                    {formatPrice(location.lunchBoxPricing.classic)}
                  </p>
                </div>
                <div className="border border-[#E4DBCD] bg-[#FAF7F2] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
                    Deluxe
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-[#8B1E1E]">
                    {formatPrice(location.lunchBoxPricing.deluxe)}
                  </p>
                </div>
                <div className="border border-[#E4DBCD] bg-[#FAF7F2] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
                    Ultimate
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-[#8B1E1E]">
                    {formatPrice(location.lunchBoxPricing.ultimate)}
                  </p>
                </div>
              </div>

              {location.lunchSpecial.enabled && (
                <div className="mt-5 flex items-center justify-between gap-4 border border-[#E4DBCD] bg-[#FAF3E3]/50 p-4">
                  <div>
                    <p className="font-semibold text-[#1C1917]">
                      {location.lunchSpecial.title}
                    </p>
                    <p className="text-sm text-[#57534E]">
                      {location.lunchSpecial.description}
                    </p>
                  </div>
                  <p className="text-lg font-semibold text-[#8B1E1E]">
                    {formatPrice(location.lunchSpecial.price)}
                  </p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE8DC] pt-5">
                <Link
                  href={`/menu?location=${location.slug}${
                    isDraftPreview ? "&preview=draft" : ""
                  }`}
                  className="text-xs font-semibold uppercase tracking-wider text-[#1C1917] underline decoration-[#B88E44] underline-offset-4 hover:text-[#8B1E1E]"
                >
                  Open Interactive {location.name} Menu
                </Link>
                <a
                  href={location.orderingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#8B1E1E] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#6C1414]"
                >
                  Order from {location.name}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Services, Landmarks & Catering */}
            <div className="space-y-6 lg:col-span-5">
              <div className="border border-[#E4DBCD] bg-white p-6">
                <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                  Available Services
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {location.services.map((srv) => (
                    <span
                      key={srv}
                      className="border border-[#E4DBCD] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#1C1917]"
                    >
                      {srv}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border border-[#E4DBCD] bg-white p-6">
                <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                  Nearby Landmarks
                </h2>
                {location.nearbyLandmarks.length > 0 ? (
                  <ul className="mt-3 space-y-1.5 text-sm text-[#44403C]">
                    {location.nearbyLandmarks.map((lm) => (
                      <li key={lm}>• {lm}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-[#78716C]">
                    Serving the {location.name} neighborhood daily.
                  </p>
                )}
              </div>

              <div className="border border-[#E4DBCD] bg-[#F2EBE0]/60 p-6">
                <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                  Catering at {location.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#44403C]">
                  {location.cateringNote}
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    href={`/catering?location=${location.slug}${
                      isDraftPreview ? "&preview=draft" : ""
                    }`}
                    className="inline-flex items-center gap-1.5 bg-[#1C1917] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#8B1E1E]"
                  >
                    Inquire for Catering
                  </Link>
                  {location.cateringUrl && (
                    <a
                      href={location.cateringUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[#1C1917] bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
                    >
                      Catering Portal
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="border border-[#E4DBCD] bg-white p-6">
                <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                  Review {location.name} on Google
                </h2>
                <p className="mt-2 text-sm text-[#57534E]">
                  Dined or picked up from {location.address}? Share your
                  feedback directly on our Google page.
                </p>
                <a
                  href={location.googleReviewUrl || location.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 bg-[#8B1E1E] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#6C1414]"
                >
                  Leave a Google Review
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Location-specific categories overview */}
          <div className="border border-[#E4DBCD] bg-white p-6 sm:p-8">
            <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917] sm:text-3xl">
              Menu Categories at {location.name}
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleCategories.map((cat) => {
                const catItems = content.menuItems.filter(
                  (item) =>
                    item.categoryId === cat.id &&
                    isItemAvailableAtLocation(item, location.slug)
                );
                return (
                  <div
                    key={cat.id}
                    className="border border-[#EFE8DC] bg-[#FAF7F2] p-5"
                  >
                    <h3 className="font-serif-display text-xl font-semibold text-[#1C1917]">
                      {cat.name}
                    </h3>
                    {catItems.length > 0 ? (
                      <ul className="mt-3 space-y-2 text-sm">
                        {catItems.map((item) => {
                          let price = getItemPriceForLocation(
                            item,
                            location.slug
                          );
                          if (item.id === "item-classic-lunch-box")
                            price = location.lunchBoxPricing.classic;
                          if (item.id === "item-deluxe-lunch-box")
                            price = location.lunchBoxPricing.deluxe;
                          if (item.id === "item-ultimate-lunch-box")
                            price = location.lunchBoxPricing.ultimate;
                          if (item.id === "item-lunch-special")
                            price = location.lunchSpecial.price;
                          return (
                            <li
                              key={item.id}
                              className="flex items-center justify-between gap-2 border-b border-[#E4DBCD] pb-1.5 last:border-b-0"
                            >
                              <span className="text-[#1C1917]">
                                {item.name}
                              </span>
                              <span className="font-semibold text-[#8B1E1E]">
                                {formatPrice(price)}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-[#78716C]">
                        Ask in-store or view our online menu for full selection.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
