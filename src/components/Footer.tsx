import Link from "next/link";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import type { SiteContent } from "@/lib/types";
import { getFullAddress, toTelHref } from "@/lib/utils";

export function Footer({
  content,
  isDraftPreview = false,
}: {
  content: SiteContent;
  isDraftPreview?: boolean;
}) {
  const previewSuffix = isDraftPreview ? "?preview=draft" : "";
  const { settings, locations, social } = content;

  return (
    <footer className="border-t border-[#2E2A27] bg-[#1C1917] pb-20 text-[#E7E0D6] sm:pb-0">
      <div className="editorial-container py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.logoAlt || settings.brandName}
                  className="h-11 w-11 shrink-0 rounded-full object-contain"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center border border-[#B88E44]/60 bg-[#8B1E1E] text-white">
                  <span className="font-serif-display text-base font-semibold">
                    ED
                  </span>
                </div>
              )}
              <div>
                <p className="font-serif-display text-2xl font-semibold tracking-wide text-white">
                  {settings.brandName}
                </p>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#D4AF6A]">
                  Housemade Dumplings · Manhattan
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#A8A29E]">
              {settings.footerSummary}
            </p>
            <div className="mt-6 space-y-1.5 text-xs text-[#A8A29E]">
              <p>
                Domains: {settings.primaryDomain} · {settings.secondaryDomain}
              </p>
              <p>
                General Contact:{" "}
                {settings.generalEmail.trim() ? (
                  <a
                    href={`mailto:${settings.generalEmail}`}
                    className="text-[#E7E0D6] underline hover:text-[#D4AF6A]"
                  >
                    {settings.generalEmail}
                  </a>
                ) : (
                  <span className="italic text-[#78716C]">
                    info@emperor-dumpling.com
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* 5 Locations Column */}
          <div className="lg:col-span-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF6A]">
              Manhattan Locations
            </h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {locations.map((loc) => (
                <div
                  key={loc.slug}
                  className="border-b border-[#2E2A27] pb-3 last:border-b-0 sm:border-b-0"
                >
                  <Link
                    href={`/locations/${loc.slug}${previewSuffix}`}
                    className="font-serif-display text-lg font-medium text-white transition hover:text-[#D4AF6A]"
                  >
                    {loc.name}
                  </Link>
                  <p className="mt-0.5 flex items-start gap-1.5 text-xs text-[#A8A29E]">
                    <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-[#B88E44]" aria-hidden="true" />
                    <span>{getFullAddress(loc)}</span>
                  </p>
                  {loc.phone.trim() && (
                    <a
                      href={toTelHref(loc.phone)}
                      className="mt-1 inline-flex items-center gap-1.5 py-0.5 text-xs text-[#E7E0D6] underline decoration-[#D4AF6A]/60 underline-offset-2 transition hover:text-[#D4AF6A]"
                    >
                      <Phone className="h-3 w-3 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
                      <span>{loc.phone}</span>
                    </a>
                  )}
                  <div className="mt-1.5 flex items-center gap-4 text-xs">
                    <a
                      href={loc.orderingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 py-1 font-medium text-[#E7E0D6] underline decoration-[#D4AF6A] underline-offset-4 hover:text-white"
                    >
                      Order Online
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                    <Link
                      href={`/locations/${loc.slug}${previewSuffix}`}
                      className="py-1 text-[#C4BDB3] hover:text-white"
                    >
                      Store Info
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation & Social Column */}
          <div className="grid grid-cols-2 gap-8 lg:col-span-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF6A]">
                Explore
              </h3>
              <ul className="mt-5 space-y-2.5 text-sm text-[#A8A29E]">
                <li>
                  <Link
                    href={`/${previewSuffix}`}
                    className="transition hover:text-white"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href={`/menu${previewSuffix}`}
                    className="transition hover:text-white"
                  >
                    Menu
                  </Link>
                </li>
                <li>
                  <Link
                    href={`/locations${previewSuffix}`}
                    className="transition hover:text-white"
                  >
                    Locations
                  </Link>
                </li>
                <li>
                  <Link
                    href={`/catering${previewSuffix}`}
                    className="transition hover:text-white"
                  >
                    Catering
                  </Link>
                </li>
                <li>
                  <Link
                    href={`/our-story${previewSuffix}`}
                    className="transition hover:text-white"
                  >
                    Our Story
                  </Link>
                </li>
                <li>
                  <Link
                    href={`/hiring${previewSuffix}`}
                    className="transition hover:text-white"
                  >
                    We&apos;re Hiring
                  </Link>
                </li>
                <li>
                  <Link
                    href={`/contact${previewSuffix}`}
                    className="transition hover:text-white"
                  >
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF6A]">
                Connect
              </h3>
              <ul className="mt-5 space-y-2.5 text-sm text-[#A8A29E]">
                <li>
                  {social.instagramUrl ? (
                    <a
                      href={social.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition hover:text-white"
                    >
                      Instagram
                    </a>
                  ) : (
                    <span className="text-[#78716C]">
                      Instagram
                    </span>
                  )}
                </li>
                <li>
                  {social.tiktokUrl ? (
                    <a
                      href={social.tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition hover:text-white"
                    >
                      TikTok
                    </a>
                  ) : (
                    <span className="text-[#78716C]">
                      TikTok
                    </span>
                  )}
                </li>
                <li>
                  {social.rednoteUrl ? (
                    <a
                      href={social.rednoteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition hover:text-white"
                    >
                      RedNote (Xiaohongshu)
                    </a>
                  ) : (
                    <span className="text-[#78716C]">
                      RedNote (Xiaohongshu)
                    </span>
                  )}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-[#2E2A27] pt-6 text-xs text-[#A8A29E] sm:flex-row sm:items-center">
          <p>{settings.copyrightText}</p>
          <div className="flex items-center gap-6">
            <Link
              href={`/privacy-policy${previewSuffix}`}
              className="transition hover:text-[#E7E0D6]"
            >
              Privacy Policy
            </Link>
            <span>Manhattan, New York City</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
