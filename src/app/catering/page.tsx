import type { Metadata } from "next";
import { ArrowUpRight, Building2, MapPin, Users } from "lucide-react";
import { getActiveSiteContent } from "@/lib/content-loader";
import { buildAbsoluteTitle } from "@/lib/seo";
import { getAllStripeLocationStatuses } from "@/lib/stripe-config";
import { PublicShell } from "@/components/PublicShell";
import { MediaFrame } from "@/components/MediaFrame";
import { CateringMenuSection } from "@/components/CateringMenuSection";
import { CateringOrderBuilder } from "@/components/CateringOrderBuilder";
import { CateringInquiryForm } from "@/components/CateringInquiryForm";
import { PrivateEventInquiryForm } from "@/components/PrivateEventInquiryForm";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await getActiveSiteContent();
  return {
    title: buildAbsoluteTitle(content.catering.seoTitle),
    description: content.catering.seoDescription,
    alternates: { canonical: "/catering" },
  };
}

const CATERING_TRAY_GALLERY = [
  {
    src: "/assets/spothopper/food_groups/catering-spread-11.jpg",
    title: "Full Catering Trays",
    caption:
      "Hot entrée trays, fried rice, and steamed white rice for Manhattan offices.",
  },
  {
    src: "/assets/spothopper/food_groups/catering-spread-12.jpg",
    title: "Corporate Lunch Spreads",
    caption:
      "Portioned for executive meetings, team luncheons, and group events.",
  },
  {
    src: "/assets/spothopper/food_groups/dim-sum-steamer-baskets1.jpg",
    title: "Dim Sum & Housemade Dumplings",
    caption:
      "Steamed pork buns, soup buns, siu mai, and crystal shrimp dumplings.",
  },
  {
    src: "/assets/spothopper/food_groups/rice-and-noodle-platter-spread1.jpg",
    title: "Noodle & Rice Platters",
    caption:
      "Shareable house fried rice, lo mein, and crispy chicken trays.",
  },
];

const PRIVATE_PARTY_SPACES = [
  {
    src: "/assets/interiors/dine-in-hall-1.jpg",
    title: "2nd Floor Private Dining Hall",
    caption:
      "Bright oak-paneled seating with custom lighting for birthdays, team dinners, and celebrations.",
  },
  {
    src: "/assets/interiors/dine-in-hall-2.jpg",
    title: "Flexible Group Table Layouts",
    caption:
      "Configured for family gatherings, corporate mixers, and pre-theater groups steps from Times Square.",
  },
  {
    src: "/assets/interiors/dine-in-hall-3.jpg",
    title: "Dedicated Upstairs Hospitality",
    caption:
      "Exclusively hosted at 688 8th Avenue with fresh Housemade Dumplings and full menu packages.",
  },
];

export default async function CateringPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { content, isDraftPreview } = await getActiveSiteContent(params);
  const defaultLoc =
    typeof params.location === "string" ? params.location : undefined;
  const canceled = params.canceled === "1";
  const enableStripeCatering =
    process.env.NEXT_PUBLIC_ENABLE_STRIPE_CATERING === "true";
  const stripeStatuses = getAllStripeLocationStatuses();

  return (
    <PublicShell content={content} isDraftPreview={isDraftPreview}>
      {/* Hero */}
      <section className="border-b border-[#E4DBCD] bg-[#FAF7F2] py-14 lg:py-20">
        <div className="editorial-container grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
              Catering (5 Stores) &amp; 8th Ave Private Events
            </p>
            <h1 className="mt-3 font-serif-display text-4xl font-semibold leading-tight tracking-tight text-[#1C1917] sm:text-5xl">
              {content.catering.heroTitle}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#44403C]">
              {content.catering.heroSubtitle}
            </p>

            {/* Service Distinction Box */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E4DBCD] bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8B1E1E]">
                  Catering Trays
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                  Available from <strong>all 5 Manhattan storefronts</strong>{" "}
                  for office pickup or group delivery.
                </p>
              </div>
              <div className="rounded-xl border border-[#B88E44]/50 bg-[#FAF3E3] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8B1E1E]">
                  Private Party Venue
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                  Hosted{" "}
                  <strong>exclusively at 688 8th Ave (Times Square)</strong>{" "}
                  on our 2nd floor dining space.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={
                  enableStripeCatering
                    ? "#catering-order-builder"
                    : "#inquiry-form"
                }
                className="focus-ring inline-flex items-center rounded-lg bg-[#A31B1B] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#821313]"
              >
                {enableStripeCatering
                  ? "Order Catering Online"
                  : "Request Catering Quote"}
              </a>
              <a
                href="#catering-menu"
                className="focus-ring inline-flex items-center rounded-lg border border-[#A31B1B] bg-white px-6 py-3.5 text-sm font-semibold text-[#A31B1B] transition hover:bg-[#FAF3E3]"
              >
                View Catering Menu
              </a>
              <a
                href="#private-party-form"
                className="focus-ring inline-flex items-center rounded-lg border border-[#1C1917] bg-white px-6 py-3.5 text-sm font-semibold text-[#1C1917] transition hover:bg-[#1C1917] hover:text-white"
              >
                Book 8th Ave Private Party
              </a>
              {content.catering.externalCateringUrl && (
                <a
                  href={content.catering.externalCateringUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-[#E4DBCD] bg-white px-5 py-3.5 text-sm font-semibold text-[#1C1917] transition hover:border-[#8B1E1E]"
                >
                  {content.catering.externalCateringLabel}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <MediaFrame
              src={
                content.catering.heroImageUrl ||
                "/assets/spothopper/food_groups/catering-spread-11.jpg"
              }
              alt={content.catering.heroImageAlt}
              placeholderLabel="Corporate & Event Catering Trays"
              aspectClass="aspect-[4/3]"
              className="rounded-2xl border border-[#E4DBCD] shadow-md"
              priority
            />
          </div>
        </div>
      </section>

      {/* Catering Trays Photography Showcase */}
      <section className="border-b border-[#E4DBCD] bg-white py-16">
        <div className="editorial-container">
          <div className="border-b border-[#EFE8DC] pb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
              Catering Trays &amp; Group Spreads · All 5 Locations
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917]">
              Prepared Fresh for Offices, Meetings &amp; Celebrations
            </h2>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CATERING_TRAY_GALLERY.map((item) => (
              <div
                key={item.src}
                className="group overflow-hidden rounded-xl border border-[#E4DBCD] bg-[#FAF7F2]"
              >
                <MediaFrame
                  src={item.src}
                  alt={item.title}
                  placeholderLabel={item.title}
                  aspectClass="aspect-[4/3]"
                />
                <div className="p-4">
                  <h3 className="font-semibold text-[#1C1917]">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                    {item.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Catering Trays Menu & Prices (Text + Downloadable PDF) */}
      <CateringMenuSection />

      {/* Online Catering Tray Ordering & Multi-LLC Stripe Checkout */}
      {enableStripeCatering &&
        content.catering.cateringMenu &&
        content.catering.orderConfig && (
          <CateringOrderBuilder
            locations={content.locations}
            cateringMenu={content.catering.cateringMenu}
            orderConfig={content.catering.orderConfig}
            stripeStatuses={stripeStatuses}
            defaultLocationSlug={defaultLoc}
            canceled={canceled}
          />
        )}

      {/* Exclusive 8th Ave Private Events Space Showcase */}
      <section
        id="private-events"
        className="border-b border-[#E4DBCD] bg-[#7A1818] py-16 text-white lg:py-20"
      >
        <div className="editorial-container">
          <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5E6C8]">
                <MapPin className="h-3.5 w-3.5" />
                Exclusively at Times Square · 688 8th Avenue
              </p>
              <h2 className="mt-2 font-serif-display text-3xl font-semibold text-white sm:text-4xl">
                Private Party Bookings (2nd Floor Dining Space)
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#F5ECEA]">
                Host birthdays, family celebrations, corporate mixers, and
                Theater District group dinners in our private upstairs dining
                room—available exclusively at 688 8th Avenue.
              </p>
            </div>
            <a
              href="#private-party-form"
              className="focus-ring inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#8B1E1E] transition hover:bg-[#FAF3E3]"
            >
              <Users className="h-4 w-4" />
              Reserve Private Space
            </a>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {PRIVATE_PARTY_SPACES.map((space) => (
              <div
                key={space.src}
                className="overflow-hidden rounded-2xl border border-[#D4AF6A]/40 bg-[#641212]"
              >
                <MediaFrame
                  src={space.src}
                  alt={space.title}
                  placeholderLabel={space.title}
                  aspectClass="aspect-[4/3]"
                  darkSurface
                />
                <div className="p-5">
                  <h3 className="font-serif-display text-2xl font-semibold text-[#F5E6C8]">
                    {space.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F5ECEA]">
                    {space.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Occasions */}
      <section className="py-16 lg:py-20">
        <div className="editorial-container">
          <div className="border-b border-[#E4DBCD] pb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
              Events We Serve
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917]">
              Designed for Every Gathering Across Manhattan
            </h2>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {content.catering.eventTypes.map((ev) => (
              <div
                key={ev.title}
                className="rounded-xl border border-[#E4DBCD] bg-white p-6"
              >
                <Building2 className="h-5 w-5 text-[#8B1E1E]" />
                <h3 className="mt-3 font-serif-display text-2xl font-semibold text-[#1C1917]">
                  {ev.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                  {ev.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Separate Catering Inquiry Form & 8th Ave Private Party Form */}
      <section className="border-t border-[#E4DBCD] bg-[#F2EBE0]/50 py-16 lg:py-20">
        <div className="editorial-container space-y-12">
          <div className="grid gap-10 lg:grid-cols-2">
            <CateringInquiryForm
              locations={content.locations}
              defaultLocationSlug={defaultLoc}
            />
            <PrivateEventInquiryForm
              packages={content.catering.orderConfig?.privateEventPackages || []}
              stripeEnabledFor8thAve={
                enableStripeCatering &&
                Boolean(
                  stripeStatuses.find((s) => s.locationSlug === "times-square")
                    ?.configured
                )
              }
              taxRatePercent={content.catering.orderConfig?.taxRatePercent ?? 8.875}
            />
          </div>

          {/* Direct Storefront Hubs */}
          <div className="rounded-2xl border border-[#E4DBCD] bg-white p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-2 border-b border-[#EFE8DC] pb-4 md:flex-row md:items-center">
              <div>
                <h3 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                  Manhattan Catering Hubs (5 Locations)
                </h3>
                <p className="text-xs text-[#57534E]">
                  Tray catering can be fulfilled from any storefront; private
                  room dining is hosted exclusively at Times Square (688 8th Ave).
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {content.locations.map((loc) => (
                <div
                  key={loc.slug}
                  className="rounded-xl border border-[#EFE8DC] bg-[#FAF7F2] p-4"
                >
                  <p className="font-semibold text-[#1C1917]">{loc.name}</p>
                  <p className="mt-0.5 text-xs text-[#57534E]">
                    {loc.address}, {loc.cityState}
                  </p>
                  <a
                    href={loc.cateringUrl || loc.orderingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#8B1E1E] underline"
                  >
                    {loc.cateringUrl ? "Direct Catering Portal" : "Order Online"}
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
