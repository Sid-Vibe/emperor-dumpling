"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, Search } from "lucide-react";
import type { SiteContent } from "@/lib/types";
import { useSite } from "./SiteContext";
import {
  formatPrice,
  getFullAddress,
  getItemPriceForLocation,
  isItemAvailableAtLocation,
} from "@/lib/utils";
import { MediaFrame } from "./MediaFrame";

export function InteractiveMenuClient({
  content,
  initialLocationSlug,
  initialCategorySlug,
}: {
  content: SiteContent;
  initialLocationSlug?: string;
  initialCategorySlug?: string;
}) {
  const {
    selectedLocationSlug,
    setSelectedLocationSlug,
    isDraftPreview,
  } = useSite();

  const [activeCategorySlug, setActiveCategorySlug] = useState<string>(
    initialCategorySlug || "all"
  );
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const params =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    const locParam = initialLocationSlug || params?.get("location") || "";
    if (locParam && content.locations.some((l) => l.slug === locParam)) {
      setSelectedLocationSlug(locParam);
    }
    const catParam = initialCategorySlug || params?.get("category") || "";
    if (catParam) {
      setActiveCategorySlug(catParam);
    }
  }, [
    initialLocationSlug,
    initialCategorySlug,
    content.locations,
    setSelectedLocationSlug,
  ]);

  const activeLocation =
    content.locations.find((l) => l.slug === selectedLocationSlug) ||
    content.locations[0];

  const visibleCategories = useMemo(
    () =>
      [...content.categories]
        .filter((c) => c.visible)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [content.categories]
  );

  const visibleAddons = useMemo(
    () => content.addons.filter((a) => a.visible),
    [content.addons]
  );

  const previewSuffix = isDraftPreview ? "?preview=draft" : "";

  const filteredCategories = useMemo(() => {
    if (activeCategorySlug === "all") return visibleCategories;
    return visibleCategories.filter((c) => c.slug === activeCategorySlug);
  }, [visibleCategories, activeCategorySlug]);

  const resolvePrice = (item: SiteContent["menuItems"][number]) => {
    if (item.id === "item-classic-lunch-box")
      return activeLocation.lunchBoxPricing.classic;
    if (item.id === "item-deluxe-lunch-box")
      return activeLocation.lunchBoxPricing.deluxe;
    if (item.id === "item-ultimate-lunch-box")
      return activeLocation.lunchBoxPricing.ultimate;
    if (item.id === "item-lunch-special")
      return activeLocation.lunchSpecial.price;
    return getItemPriceForLocation(item, activeLocation.slug);
  };

  return (
    <div className="editorial-container py-12 lg:py-16">
      {/* Location Selection Banner */}
      <div className="border border-[#D8CFC0] bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
              Storefront & Live Pricing
            </p>
            <h2 className="mt-1 font-serif-display text-2xl font-semibold text-[#1C1917] sm:text-3xl">
              {activeLocation.name} · {activeLocation.address}
            </h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#44403C]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#8B1E1E]" />
                {getFullAddress(activeLocation)}
              </span>
              {activeLocation.hours && <span>· {activeLocation.hours}</span>}
              {activeLocation.phone && <span>· {activeLocation.phone}</span>}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/locations/${activeLocation.slug}${previewSuffix}`}
              className="focus-ring border border-[#E4DBCD] bg-[#FAF7F2] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#1C1917] transition hover:border-[#1C1917]"
            >
              Store Info
            </Link>
            <a
              href={activeLocation.orderingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-[#A31B1B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#821313]"
            >
              Order from {activeLocation.name}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* 5 Location Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-[#EFE8DC] pt-5">
          {content.locations.map((loc) => {
            const selected = loc.slug === activeLocation.slug;
            return (
              <button
                key={loc.slug}
                type="button"
                onClick={() => setSelectedLocationSlug(loc.slug)}
                className={`focus-ring px-4 py-2 text-xs font-semibold tracking-wide transition ${
                  selected
                    ? "bg-[#1C1917] text-white"
                    : "border border-[#E4DBCD] bg-[#FAF7F2] text-[#44403C] hover:border-[#1C1917]"
                }`}
              >
                {loc.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category & Search Controls */}
      <div className="mt-8 flex flex-col justify-between gap-4 border-b border-[#E4DBCD] pb-5 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategorySlug("all")}
            className={`focus-ring px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition ${
              activeCategorySlug === "all"
                ? "bg-[#8B1E1E] text-white"
                : "border border-[#E4DBCD] bg-white text-[#44403C] hover:border-[#1C1917]"
            }`}
          >
            All Categories
          </button>
          {visibleCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategorySlug(cat.slug)}
              className={`focus-ring px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                activeCategorySlug === cat.slug
                  ? "bg-[#8B1E1E] text-white"
                  : "border border-[#E4DBCD] bg-white text-[#44403C] hover:border-[#1C1917]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter menu items..."
            aria-label="Filter menu items"
            className="focus-ring w-full border border-[#D8CFC0] bg-white py-2.5 pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#78716C]"
          />
        </div>
      </div>

      {/* Categories & Items */}
      <div className="mt-10 space-y-14">
        {filteredCategories.map((category) => {
          const items = content.menuItems
            .filter(
              (item) =>
                item.categoryId === category.id &&
                isItemAvailableAtLocation(item, activeLocation.slug)
            )
            .filter((item) => {
              if (!searchQuery.trim()) return true;
              const q = searchQuery.toLowerCase();
              return (
                item.name.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q) ||
                item.tags.some((t) => t.toLowerCase().includes(q))
              );
            })
            .sort((a, b) => a.sortOrder - b.sortOrder);

          const isLunchCategory = category.slug === "build-your-own-lunch-box";
          const useCirclePlate =
            category.id === "cat-dumplings" ||
            category.id === "cat-soup-noodles" ||
            category.id === "cat-soups" ||
            category.id === "cat-appetizers" ||
            category.id === "cat-pan-fried-noodles";

          return (
            <section key={category.id} aria-labelledby={`cat-${category.slug}`}>
              <div className="border-b border-[#E4DBCD] pb-4">
                <h2
                  id={`cat-${category.slug}`}
                  className="font-serif-display text-3xl font-semibold text-[#1C1917]"
                >
                  {category.name}
                </h2>
                <p className="mt-1 text-sm text-[#57534E]">
                  {category.description}
                </p>
              </div>

              {items.length > 0 && (
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {items.map((item) => {
                    const resolvedPrice = resolvePrice(item);

                    return (
                      <article
                        key={item.id}
                        className="group flex flex-col gap-4 rounded-xl border border-[#E4DBCD] bg-white p-5 transition hover:border-[#8B1E1E] sm:flex-row"
                      >
                        <div className="w-full shrink-0 sm:w-44">
                          <MediaFrame
                            src={item.imageUrl}
                            alt={item.imageAlt || item.name}
                            placeholderLabel={item.name}
                            aspectClass="aspect-[4/3]"
                            className="rounded-lg border border-[#EFE8DC]"
                            cropMode={
                              useCirclePlate
                                ? "plate-circle"
                                : category.id === "cat-lunch-box" ||
                                  category.id === "cat-beverages"
                                ? "default"
                                : "plate-tight"
                            }
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between gap-3">
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <h3 className="text-lg font-bold leading-snug text-[#1C1917]">
                                {item.name}
                              </h3>
                              <span
                                className={`shrink-0 text-right font-bold ${
                                  item.priceDisplay
                                    ? "text-xs text-[#8B1E1E] sm:text-sm"
                                    : resolvedPrice === null
                                    ? "text-xs text-[#78716C]"
                                    : "text-base text-[#8B1E1E]"
                                }`}
                              >
                                {item.priceDisplay
                                  ? item.priceDisplay
                                  : formatPrice(resolvedPrice)}
                              </span>
                            </div>
                            {item.description && (
                              <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                                {item.description}
                              </p>
                            )}
                            {item.tags.length > 0 && (
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {item.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="border border-[#E4DBCD] bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-medium text-[#57534E]"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Direct POS Ordering Link */}
                          <div className="flex items-center justify-end border-t border-[#EFE8DC] pt-3">
                            <a
                              href={activeLocation.orderingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="focus-ring inline-flex items-center gap-1.5 rounded-md bg-[#A31B1B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#821313]"
                            >
                              Order at {activeLocation.name}
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Add-ons under Build Your Own Lunch Box */}
              {isLunchCategory && visibleAddons.length > 0 && (
                <div className="mt-6 rounded-xl border border-[#E4DBCD] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78716C]">
                    Lunch Box Customize &amp; Add-Ons · Served Daily 11:00 AM – 3:30 PM
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {visibleAddons.map((addon) => (
                      <div
                        key={addon.id}
                        className="flex items-center justify-between border border-[#EFE8DC] bg-[#FAF7F2] px-4 py-2.5 text-sm"
                      >
                        <span className="font-medium text-[#1C1917]">
                          {addon.name}
                        </span>
                        <span className="font-semibold text-[#8B1E1E]">
                          +{formatPrice(addon.price)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {category.slug === "rice-bowls" && (
                <p className="mt-4 rounded-lg border border-[#E4DBCD] bg-[#FAF7F2] px-4 py-2.5 text-xs text-[#57534E]">
                  TV Menu Options: Change rice to Fried Rice (+$3.00) or Lo Mein Noodle (+$3.50). All entrées served with 2 sauces (additional sauce +$0.25 · extra side sauce +$1.00). 3.5% in-store discount for cash payment.
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
