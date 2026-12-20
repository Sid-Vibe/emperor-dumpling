import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { getActiveSiteContent } from "@/lib/content-loader";
import { buildAbsoluteTitle } from "@/lib/seo";
import { PublicShell } from "@/components/PublicShell";
import { MediaFrame } from "@/components/MediaFrame";
import { OrderTriggerButton } from "@/components/HeroOrderButton";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await getActiveSiteContent();
  return {
    title: buildAbsoluteTitle(content.story.seoTitle),
    description: content.story.seoDescription,
    alternates: { canonical: "/our-story" },
  };
}

const STORY_CRAFT_GALLERY = [
  {
    src: "/assets/story/handmade-dumplings-craft.jpg",
    title: "Hand-Pleated In-House",
    caption:
      "Each dumpling wrapper is filled with freshly seasoned ingredients and pleated by hand in our kitchen.",
    aspect: "aspect-[4/5]",
  },
  {
    src: "/assets/story/pan-fried-promo.jpg",
    title: "Pan-Fried With a Delicate Twist",
    caption:
      "Golden, crisp bottoms paired with tender, steam-sealed pleats for our signature New York City bite.",
    aspect: "aspect-[4/5]",
  },
  {
    src: "/assets/story/dumpling-plate-overhead.jpg",
    title: "Prepared Fresh to Order",
    caption:
      "Served hot with house chili oil and aged black vinegar across five Manhattan neighborhoods.",
    aspect: "aspect-[4/5]",
  },
];

const STORY_SPACES_GALLERY = [
  {
    src: "/assets/interiors/dine-in-hall-1.jpg",
    alt: "Emperor Dumpling warm oak dining room with illuminated wall art",
    caption: "Warm wood-paneled dining rooms designed for comfortable neighborhood meals",
  },
  {
    src: "/assets/interiors/dine-in-hall-2.jpg",
    alt: "Bright Manhattan dining hall and seating",
    caption: "Spacious seating for solo lunches, group dinners, and private gatherings",
  },
  {
    src: "/assets/spothopper/food_groups/dim-sum-steamer-baskets1.jpg",
    alt: "Steaming bamboo baskets of soup pork buns and dim sum",
    caption: "Steaming bamboo baskets of soup pork buns, siu mai, and crystal shrimp dumplings",
  },
];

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
      {/* Hero Story Split */}
      <section className="border-b border-[#E4DBCD] bg-[#FAF7F2] py-14 lg:py-20">
        <div className="editorial-container grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
              Our Story · Manhattan NYC
            </p>
            <h1 className="mt-3 font-serif-display text-4xl font-semibold leading-tight text-[#1C1917] sm:text-5xl">
              {content.story.heroTitle}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-[#44403C]">
              {content.story.heroSubtitle}
            </p>
            <p className="mt-5 text-base leading-relaxed text-[#57534E]">
              {content.story.introParagraph}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <OrderTriggerButton label="Order Housemade Dumplings" />
              <Link
                href={`/locations${previewSuffix}`}
                className="focus-ring inline-flex items-center gap-2 rounded-lg border border-[#1C1917] bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#1C1917] transition hover:bg-[#1C1917] hover:text-white"
              >
                Explore 5 Locations
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <MediaFrame
              src={
                content.story.heroImageUrl ||
                "/assets/story/handmade-dumplings-craft.jpg"
              }
              alt="Emperor Dumpling Housemade Dumplings Craftsmanship"
              placeholderLabel="Emperor Dumpling Kitchen Craft"
              aspectClass="aspect-[4/3]"
              className="rounded-2xl border border-[#E4DBCD] shadow-md"
              priority
            />
          </div>
        </div>
      </section>

      {/* Kitchen Craft Showcase: Handmade, Pan-Fried, Dumpling Plate */}
      <section className="border-b border-[#E4DBCD] bg-white py-16 lg:py-20">
        <div className="editorial-container">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
              In-House Craftsmanship
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917] sm:text-4xl">
              Made by Hand, Seared to Golden Perfection
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STORY_CRAFT_GALLERY.map((card) => (
              <div
                key={card.src}
                className="group overflow-hidden rounded-2xl border border-[#E4DBCD] bg-[#FAF7F2]"
              >
                <MediaFrame
                  src={card.src}
                  alt={card.title}
                  placeholderLabel={card.title}
                  aspectClass={card.aspect}
                />
                <div className="p-6">
                  <h3 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                    {card.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story Pillars & Restaurant Spaces */}
      <section className="border-b border-[#E4DBCD] bg-[#7A1818] py-16 text-white lg:py-20">
        <div className="editorial-container">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F5E6C8]">
                  Our Commitment
                </p>
                <h2 className="mt-2 font-serif-display text-3xl font-semibold text-white sm:text-4xl">
                  Built for Authenticity &amp; Neighborhood Hospitality
                </h2>
              </div>

              <div className="space-y-6 border-t border-white/15 pt-6">
                {content.story.sections.map((section) => (
                  <div key={section.title}>
                    <h3 className="font-serif-display text-2xl font-semibold text-[#F5E6C8]">
                      {section.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#F5ECEA]">
                      {section.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {STORY_SPACES_GALLERY.map((photo, idx) => (
                <div
                  key={photo.src}
                  className={`overflow-hidden rounded-2xl border border-[#D4AF6A]/35 bg-[#641212] ${
                    idx === 0 ? "sm:col-span-2" : ""
                  }`}
                >
                  <MediaFrame
                    src={photo.src}
                    alt={photo.alt}
                    placeholderLabel={photo.alt}
                    aspectClass={idx === 0 ? "aspect-[16/9]" : "aspect-[4/3]"}
                    darkSurface
                  />
                  <p className="px-4 py-3 text-xs text-[#F5ECEA]">
                    {photo.caption}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5 Manhattan Neighborhoods Strip */}
      <section className="bg-[#FAF7F2] py-16">
        <div className="editorial-container">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E4DBCD] pb-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
                Across Manhattan
              </p>
              <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917]">
                Five Storefronts Serving New York Daily
              </h2>
            </div>
            <Link
              href={`/catering${previewSuffix}`}
              className="text-xs font-semibold uppercase tracking-[0.15em] text-[#8B1E1E] underline underline-offset-4 hover:text-[#6C1414]"
            >
              Catering &amp; 8th Ave Private Events →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {content.locations.map((loc) => (
              <Link
                key={loc.slug}
                href={`/locations/${loc.slug}${previewSuffix}`}
                className="group overflow-hidden rounded-xl border border-[#E4DBCD] bg-white transition hover:-translate-y-0.5 hover:border-[#8B1E1E]"
              >
                <MediaFrame
                  src={loc.storePhotoUrl}
                  alt={loc.storePhotoAlt}
                  placeholderLabel={loc.name}
                  aspectClass="aspect-[4/3]"
                />
                <div className="p-4">
                  <p className="font-serif-display text-xl font-semibold text-[#1C1917] group-hover:text-[#8B1E1E]">
                    {loc.name}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#57534E]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8B1E1E]" />
                    {loc.address}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
