import type { Metadata } from "next";
import { getActiveSiteContent } from "@/lib/content-loader";
import { PublicShell } from "@/components/PublicShell";
import { LocationsFinderClient } from "@/components/LocationsFinderClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manhattan Locations | Times Square, Herald Square, Chelsea, Midtown East, UES",
  description:
    "Find all five Emperor Dumpling Manhattan NYC locations with addresses, Google Maps directions, hours, and direct online ordering links.",
  alternates: { canonical: "/locations" },
};

export default async function LocationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { content, isDraftPreview } = await getActiveSiteContent(params);

  return (
    <PublicShell content={content} isDraftPreview={isDraftPreview}>
      <section className="border-b border-[#E4DBCD] bg-[#FAF7F2] py-14">
        <div className="editorial-container">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
            Five Manhattan Neighborhoods
          </p>
          <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#1C1917] sm:text-5xl">
            Emperor Dumpling Locations
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#44403C]">
            Every storefront maintains its own menu pricing, operating hours,
            and direct online ordering channel.
          </p>
        </div>
      </section>

      <LocationsFinderClient locations={content.locations} />
    </PublicShell>
  );
}
