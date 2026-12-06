import type { Metadata } from "next";
import { Briefcase, Clock, MapPin, Users } from "lucide-react";
import { getActiveSiteContent } from "@/lib/content-loader";
import { PublicShell } from "@/components/PublicShell";
import { MediaFrame } from "@/components/MediaFrame";
import { HiringForm } from "@/components/HiringForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "We're Hiring | Careers Across 5 Manhattan Storefronts",
  description:
    "Apply to join the Emperor Dumpling team across Times Square, Herald Square, Chelsea, Midtown East, and Upper East Side. Now hiring Cashiers, Runners, and Cooks.",
  alternates: { canonical: "/hiring" },
};

const OPEN_ROLES = [
  {
    title: "Cashier & Front of House",
    description:
      "Welcome guests warmly, manage Toast/POS orders quickly and accurately, and keep pickup counters organized during busy Manhattan meal rushes.",
  },
  {
    title: "Food Runner & Expediter",
    description:
      "Coordinate dining room service and delivery handoffs, double-checking every dumpling order, sauce, and lunch box before it leaves the pass.",
  },
  {
    title: "Line Cook & Dumpling Prep",
    description:
      "Join our kitchen team preparing fresh in-house dumplings, comforting soup noodles, and stir-fried entrées with pride and consistency.",
  },
];

export default async function HiringPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { content, isDraftPreview } = await getActiveSiteContent(params);

  return (
    <PublicShell content={content} isDraftPreview={isDraftPreview}>
      {/* Hero */}
      <section className="border-b border-[#E4DBCD] bg-[#FAF7F2] py-14 lg:py-20">
        <div className="editorial-container grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
              Careers · Manhattan, NYC
            </p>
            <h1 className="mt-3 font-serif-display text-4xl font-semibold leading-tight text-[#1C1917] sm:text-5xl">
              We&apos;re Hiring Across All Five Manhattan Locations
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#44403C]">
              Emperor Dumpling is growing fast across Times Square, Herald
              Square, Chelsea, Midtown East, and the Upper East Side. We&apos;re
              looking for dependable, welcoming people who care about authentic
              food and great neighborhood hospitality.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { icon: Users, label: "Friendly Team Culture" },
                { icon: Clock, label: "Full & Part-Time Shifts" },
                { icon: MapPin, label: "5 Accessible Locations" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-2 rounded-xl border border-[#E4DBCD] bg-white px-3.5 py-3 text-xs font-semibold text-[#1C1917]"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-[#8B1E1E]" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6">
            <MediaFrame
              src="/assets/story/handmade-dumplings-craft.jpg"
              alt="Emperor Dumpling kitchen team handcrafting dumplings"
              placeholderLabel="Join the Emperor Dumpling Team"
              aspectClass="aspect-[4/3]"
              className="rounded-2xl border border-[#E4DBCD] shadow-md"
              priority
            />
          </div>
        </div>
      </section>

      {/* Open Roles + Application Form */}
      <section className="py-16 lg:py-20">
        <div className="editorial-container grid gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
                Open Positions
              </p>
              <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917]">
                Roles We Are Recruiting For
              </h2>
            </div>

            <div className="space-y-4">
              {OPEN_ROLES.map((role) => (
                <div
                  key={role.title}
                  className="rounded-xl border border-[#E4DBCD] bg-white p-5"
                >
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-[#8B1E1E]" />
                    <h3 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                      {role.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                    {role.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#E4DBCD] bg-[#FAF3E3]/70 p-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#8B1E1E]">
                5 Storefronts
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-[#44403C]">
                {content.locations.map((loc) => (
                  <li key={loc.slug}>
                    <strong>{loc.name}:</strong> {loc.address}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <HiringForm locations={content.locations} />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
