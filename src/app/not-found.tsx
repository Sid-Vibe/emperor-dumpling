import Link from "next/link";
import { INITIAL_SITE_CONTENT } from "@/lib/default-content";
import { PublicShell } from "@/components/PublicShell";

export default function NotFound() {
  return (
    <PublicShell content={INITIAL_SITE_CONTENT}>
      <section className="bg-[#FAF7F2] py-20 lg:py-28">
        <div className="editorial-container mx-auto max-w-2xl text-center">
          <img
            src="/assets/brand/logo.png"
            alt="Emperor Dumpling"
            className="mx-auto h-16 w-16 rounded-full object-contain"
          />
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-[#8B1E1E]">
            Emperor Dumpling NYC
          </p>
          <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#1C1917] sm:text-5xl">
            Page Moved or Not Found
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#44403C]">
            We recently updated our website, so this link may have moved. Use
            the quick links below to explore our menu, find any of our five
            Manhattan locations, or request catering.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="focus-ring rounded-lg bg-[#8B1E1E] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#6C1414]"
            >
              Homepage
            </Link>
            <Link
              href="/menu"
              className="focus-ring rounded-lg border border-[#D8CFC0] bg-white px-6 py-3 text-sm font-semibold text-[#1C1917] transition hover:border-[#8B1E1E]"
            >
              View Menu
            </Link>
            <Link
              href="/locations"
              className="focus-ring rounded-lg border border-[#D8CFC0] bg-white px-6 py-3 text-sm font-semibold text-[#1C1917] transition hover:border-[#8B1E1E]"
            >
              All 5 Locations
            </Link>
            <Link
              href="/catering"
              className="focus-ring rounded-lg border border-[#D8CFC0] bg-white px-6 py-3 text-sm font-semibold text-[#1C1917] transition hover:border-[#8B1E1E]"
            >
              Catering &amp; Private Parties
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
