import type { Metadata } from "next";
import { ArrowUpRight, Building2 } from "lucide-react";
import { getActiveSiteContent } from "@/lib/content-loader";
import { PublicShell } from "@/components/PublicShell";
import { MediaFrame } from "@/components/MediaFrame";
import { CateringInquiryForm } from "@/components/CateringInquiryForm";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await getActiveSiteContent();
  return {
    title: content.catering.seoTitle,
    description: content.catering.seoDescription,
    alternates: { canonical: "/catering" },
  };
}

const CATERING_TRAY_GALLERY = [
  {
    src: "/assets/spothopper/food_groups/catering-spread-11.jpg",
    title: "Full Catering Trays",
    caption: "Hot entrée trays, fried rice, and steamed white rice for Manhattan offices.",
  },
  {
    src: "/assets/spothopper/food_groups/catering-spread-12.jpg",
    title: "Corporate Lunch Spreads",
    caption: "Portioned for executive meetings, team luncheons, and group events.",
  },
  {
    src: "/assets/spothopper/food_groups/dim-sum-steamer-baskets1.jpg",
    title: "Dim Sum & Housemade Dumplings",
    caption: "Steamed pork buns, soup buns, siu mai, and crystal shrimp dumplings.",
  },
  {
    src: "/assets/spothopper/food_groups/rice-and-noodle-platter-spread1.jpg",
    title: "Noodle & Rice Platters",
    caption: "Shareable house fried rice, lo mein, and crispy chicken trays.",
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

  return (
    <PublicShell content={content} isDraftPreview={isDraftPreview}>
      <section className="border-b border-[#E4DBCD] bg-[#FAF7F2] py-14 lg:py-20">
        <div className="editorial-container grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
              Manhattan Catering
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight text-[#1C1917] sm:text-5xl">
              {content.catering.heroTitle}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#44403C]">
              {content.catering.heroSubtitle}
            </p>
            <p className="mt-4 text-sm text-[#57534E]">
              {content.catering.corporateNote}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#inquiry-form"
                className="focus-ring inline-flex items-center rounded-lg bg-[#A31B1B] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#821313]"
              >
                Send Catering Inquiry
              </a>
              {content.catering.externalCateringUrl && (
                <a
                  href={content.catering.externalCateringUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-[#1C1917] bg-white px-6 py-3.5 text-sm font-semibold text-[#1C1917] transition hover:bg-[#1C1917] hover:text-white"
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
              className="border border-[#E4DBCD]"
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
              Catering Trays & Group Spreads
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917]">
              Prepared Fresh for Offices, Meetings & Celebrations
            </h2>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CATERING_TRAY_GALLERY.map((item) => (
              <div
                key={item.src}
                className="group border border-[#E4DBCD] bg-[#FAF7F2]"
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
                className="border border-[#E4DBCD] bg-white p-6"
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

      {/* Catering Inquiry Form + Direct Location Links */}
      <section className="border-t border-[#E4DBCD] bg-[#F2EBE0]/50 py-16 lg:py-20">
        <div className="editorial-container grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <CateringInquiryForm
              locations={content.locations}
              defaultLocationSlug={defaultLoc}
            />
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="border border-[#E4DBCD] bg-white p-6">
              <h3 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                Manhattan Catering Hubs
              </h3>
              <p className="mt-1 text-xs text-[#57534E]">
                Tell us your preferred storefront in the inquiry form and our
                team will coordinate tray quantities and pickup/delivery timing.
              </p>
              <div className="mt-4 divide-y divide-[#EFE8DC]">
                {content.locations.map((loc) => (
                  <div key={loc.slug} className="py-3">
                    <p className="font-semibold text-[#1C1917]">{loc.name}</p>
                    <p className="text-xs text-[#57534E]">
                      {loc.address}, {loc.cityState}
                    </p>
                    {loc.cateringUrl ? (
                      <a
                        href={loc.cateringUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#8B1E1E] underline"
                      >
                        Direct Catering Portal
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    ) : (
                      <a
                        href={loc.orderingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#44403C] underline"
                      >
                        Store Online Ordering
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
