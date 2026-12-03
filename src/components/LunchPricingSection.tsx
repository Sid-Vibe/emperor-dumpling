"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock } from "lucide-react";
import type { LocationData, MenuAddon } from "@/lib/types";
import { useSite } from "./SiteContext";
import { formatPrice } from "@/lib/utils";

export function LunchPricingSection({
  locations,
  addons,
  heading,
  subheading,
  lunchImageUrl,
  lunchImageAlt,
}: {
  locations: LocationData[];
  addons: MenuAddon[];
  heading: string;
  subheading: string;
  lunchImageUrl: string;
  lunchImageAlt: string;
}) {
  const { selectedLocationSlug, setSelectedLocationSlug, isDraftPreview } =
    useSite();

  const activeLocation =
    locations.find((l) => l.slug === selectedLocationSlug) || locations[0];
  const previewSuffix = isDraftPreview ? "?preview=draft" : "";
  const visibleAddons = addons.filter((a) => a.visible);

  return (
    <section className="border-y border-[#E4DBCD] bg-[#F2EBE0]/60 py-20 lg:py-24">
      <div className="editorial-container">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          {/* Left editorial column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
              Midday Favorites
            </p>
            <h2 className="mt-3 font-serif-display text-3xl font-semibold leading-tight text-[#1C1917] sm:text-4xl">
              {heading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#44403C]">
              {subheading}
            </p>

            <div className="mt-8">
              {lunchImageUrl ? (
                <div className="overflow-hidden border border-[#E4DBCD] bg-white">
                  <img
                    src={lunchImageUrl}
                    alt={lunchImageAlt}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/3] flex-col items-center justify-center border border-dashed border-[#CBBFA9] bg-[#FAF7F2] p-6 text-center">
                  <p className="font-serif-display text-lg font-medium text-[#1C1917]">
                    Lunch Box Photography Slot
                  </p>
                  <p className="mt-1 text-xs text-[#78716C]">
                    Upload your authentic lunch box photo in Admin CMS
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right interactive location pricing */}
          <div className="lg:col-span-7">
            <div className="border border-[#D8CFC0] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DBCD] pb-5">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#78716C]">
                    Select Location for Pricing
                  </span>
                  <h3 className="mt-1 font-serif-display text-2xl font-semibold text-[#1C1917]">
                    {activeLocation.name} · {activeLocation.address}
                  </h3>
                </div>
                {!activeLocation.lunchBoxPricing.confirmed && (
                  <span className="inline-flex items-center gap-1.5 border border-[#B88E44]/50 bg-[#FAF3E3] px-2.5 py-1 text-[11px] font-medium text-[#7C591A]">
                    <Clock className="h-3 w-3" />
                    Initial Pricing — Subject to Confirmation
                  </span>
                )}
              </div>

              {/* Location switcher pills */}
              <div
                className="mt-5 flex flex-wrap gap-2"
                role="tablist"
                aria-label="Select Manhattan location for lunch pricing"
              >
                {locations.map((loc) => {
                  const active = loc.slug === activeLocation.slug;
                  return (
                    <button
                      key={loc.slug}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedLocationSlug(loc.slug)}
                      className={`focus-ring px-3.5 py-2 text-xs font-semibold tracking-wide transition ${
                        active
                          ? "bg-[#1C1917] text-white"
                          : "border border-[#E4DBCD] bg-[#FAF7F2] text-[#44403C] hover:border-[#1C1917]"
                      }`}
                    >
                      {loc.name}
                    </button>
                  );
                })}
              </div>

              {/* 3 Lunch Box tiers */}
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  {
                    name: "Classic",
                    price: activeLocation.lunchBoxPricing.classic,
                  },
                  {
                    name: "Deluxe",
                    price: activeLocation.lunchBoxPricing.deluxe,
                  },
                  {
                    name: "Ultimate",
                    price: activeLocation.lunchBoxPricing.ultimate,
                  },
                ].map((tier) => (
                  <div
                    key={tier.name}
                    className="border border-[#E4DBCD] bg-[#FAF7F2] p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78716C]">
                      Lunch Box
                    </p>
                    <p className="mt-1 font-serif-display text-xl font-semibold text-[#1C1917]">
                      {tier.name}
                    </p>
                    <p className="mt-3 text-2xl font-semibold text-[#8B1E1E]">
                      {formatPrice(tier.price)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Lunch Special */}
              {activeLocation.lunchSpecial.enabled && (
                <div className="mt-5 flex flex-col justify-between gap-3 border border-[#D8CFC0] bg-[#FAF3E3]/50 p-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#8B1E1E]" />
                      <p className="font-serif-display text-lg font-semibold text-[#1C1917]">
                        {activeLocation.lunchSpecial.title}
                      </p>
                    </div>
                    <p className="mt-1 text-sm text-[#44403C]">
                      {activeLocation.lunchSpecial.description}
                    </p>
                  </div>
                  <p className="shrink-0 text-xl font-semibold text-[#8B1E1E]">
                    {formatPrice(activeLocation.lunchSpecial.price)}
                  </p>
                </div>
              )}

              {/* Editable Add-ons */}
              {visibleAddons.length > 0 && (
                <div className="mt-6 border-t border-[#E4DBCD] pt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78716C]">
                    Customizable Add-Ons
                  </p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {visibleAddons.map((addon) => (
                      <div
                        key={addon.id}
                        className="flex items-center justify-between border border-[#EFE8DC] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                      >
                        <span className="text-[#1C1917]">{addon.name}</span>
                        <span className="font-semibold text-[#44403C]">
                          {formatPrice(addon.price)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DBCD] pt-5">
                <Link
                  href={`/menu?location=${activeLocation.slug}${
                    isDraftPreview ? "&preview=draft" : ""
                  }`}
                  className="text-xs font-semibold uppercase tracking-[0.15em] text-[#1C1917] underline decoration-[#B88E44] underline-offset-4 hover:text-[#8B1E1E]"
                >
                  View Full {activeLocation.name} Menu
                </Link>
                <a
                  href={activeLocation.orderingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex items-center gap-1.5 bg-[#8B1E1E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#6C1414]"
                >
                  Order from {activeLocation.name}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
