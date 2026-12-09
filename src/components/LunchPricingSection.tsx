"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock, Sparkles } from "lucide-react";
import type { LocationData, MenuAddon } from "@/lib/types";
import { useSite } from "./SiteContext";
import { formatPrice } from "@/lib/utils";
import { MediaFrame } from "./MediaFrame";

const LARGE_LUNCH_ENTREES = [
  {
    name: "Sweet & Sour Chicken",
    img: "/assets/food/lunch-special/sweet-sour-chicken.jpg",
  },
  {
    name: "Mongolian Beef Over Rice",
    img: "/assets/food/lunch-special/mongolian-beef-over-rice.jpg",
  },
  {
    name: "General Tso's Chicken Over Rice",
    img: "/assets/food/lunch-special/general-tso-s-chicken.jpg",
  },
  {
    name: "Mala Chicken Over Rice",
    img: "/assets/food/lunch-special/mala-spicy-chicken-over-rice.jpg",
  },
  {
    name: "Pork Ribs Over Rice",
    img: "/assets/food/lunch-special/pork-ribs-over-rice.jpg",
  },
  {
    name: "Curry Chicken Over Rice",
    img: "/assets/food/lunch-special/curry-chicken-over-rice.jpg",
  },
  {
    name: "Chicken Broccoli Over Rice",
    img: "/assets/food/lunch-special/chicken-broccoli-over-rice.jpg",
  },
  {
    name: "Green Pepper Steak Over Rice",
    img: "/assets/food/lunch-special/green-pepper-steak-over-rice.jpg",
  },
  {
    name: "Fried Chicken Wings",
    img: "/assets/food/lunch-special/fried-chicken-wings.jpg",
  },
  {
    name: "Mapo Tofu",
    img: "/assets/food/lunch-special/mapo-tofu-w-minced-beef-over-rice.jpg",
  },
];

export function LunchPricingSection({
  locations,
  addons,
  heading,
  subheading,
}: {
  locations: LocationData[];
  addons: MenuAddon[];
  heading: string;
  subheading: string;
  lunchImageUrl?: string;
  lunchImageAlt?: string;
}) {
  const { selectedLocationSlug, setSelectedLocationSlug, isDraftPreview } =
    useSite();
  const [activeTab, setActiveTab] = useState<"byo" | "large">("byo");

  const activeLocation =
    locations.find((l) => l.slug === selectedLocationSlug) || locations[0];
  const previewSuffix = isDraftPreview ? "?preview=draft" : "";
  const visibleAddons = addons.filter((a) => a.visible);

  const byoTiers = [
    {
      name: "Classic",
      detail: "1 Entrée + Base",
      price: activeLocation.lunchBoxPricing.classic,
      img: "/assets/lunch/byo-classic.jpg",
    },
    {
      name: "Deluxe",
      detail: "2 Entrées + Base",
      price: activeLocation.lunchBoxPricing.deluxe,
      img: "/assets/lunch/byo-deluxe.jpg",
    },
    {
      name: "Ultimate",
      detail: "3 Entrées + Base",
      price: activeLocation.lunchBoxPricing.ultimate,
      img: "/assets/lunch/byo-ultimate.jpg",
    },
  ];

  return (
    <section className="border-y border-[#E4DBCD] bg-[#F2EBE0]/65 py-20 lg:py-24">
      <div className="editorial-container">
        {/* Header & Daily Schedule Banner */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#D8CFC0] pb-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8B1E1E]/25 bg-[#FAF3E3] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#8B1E1E]">
              <Clock className="h-3.5 w-3.5" />
              Everyday · 11:00 AM – 3:30 PM · All 5 Locations
            </div>
            <h2 className="mt-3 font-serif-display text-3xl font-semibold leading-tight text-[#1C1917] sm:text-4xl">
              {heading}
            </h2>
            <p className="mt-2 text-base leading-relaxed text-[#44403C]">
              {subheading}
            </p>
          </div>

          {/* Clear Toggle Between Both Lunch Formats */}
          <div
            role="tablist"
            aria-label="Lunch Special Format"
            className="inline-flex shrink-0 rounded-xl border border-[#D8CFC0] bg-white p-1 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "byo"}
              onClick={() => setActiveTab("byo")}
              className={`focus-ring rounded-lg px-4 py-2.5 text-xs font-semibold tracking-wide transition sm:text-sm ${
                activeTab === "byo"
                  ? "bg-[#8B1E1E] text-white shadow-xs"
                  : "text-[#44403C] hover:text-[#1C1917]"
              }`}
            >
              Build Your Own Lunch Box
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "large"}
              onClick={() => setActiveTab("large")}
              className={`focus-ring rounded-lg px-4 py-2.5 text-xs font-semibold tracking-wide transition sm:text-sm ${
                activeTab === "large"
                  ? "bg-[#8B1E1E] text-white shadow-xs"
                  : "text-[#44403C] hover:text-[#1C1917]"
              }`}
            >
              Large Portion Special ($13.99)
            </button>
          </div>
        </div>

        {/* TYPE 1: BUILD YOUR OWN LUNCH BOX */}
        {activeTab === "byo" ? (
          <div className="mt-8 rounded-2xl border border-[#D8CFC0] bg-white p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[#EFE8DC] pb-5 md:flex-row md:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8B1E1E]">
                  Build Your Own Lunch Box · Choose White Rice, Fried Rice, Lo-Mein or French Fries
                </p>
                <h3 className="mt-1 font-serif-display text-2xl font-semibold text-[#1C1917] sm:text-3xl">
                  {activeLocation.name} ({activeLocation.address})
                </h3>
              </div>

              <div
                className="flex flex-wrap gap-2"
                role="tablist"
                aria-label="Select Manhattan location for lunch box pricing"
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
                      className={`focus-ring rounded-lg px-3.5 py-2 text-xs font-semibold tracking-wide transition ${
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
            </div>

            {/* 3 Visual Tiers */}
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {byoTiers.map((tier) => (
                <div
                  key={tier.name}
                  className="group overflow-hidden rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] transition hover:border-[#8B1E1E]"
                >
                  <MediaFrame
                    src={tier.img}
                    alt={`${tier.name} Build Your Own Lunch Box — ${tier.detail}`}
                    placeholderLabel={tier.name}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="flex items-center justify-between p-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#78716C]">
                        {tier.detail}
                      </p>
                      <p className="mt-0.5 font-serif-display text-2xl font-semibold text-[#1C1917]">
                        {tier.name} Box
                      </p>
                    </div>
                    <p className="text-2xl font-bold text-[#8B1E1E]">
                      {formatPrice(tier.price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Customizable Add-Ons Strip */}
            {visibleAddons.length > 0 && (
              <div className="mt-6 rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78716C]">
                  Customize Your Lunch Box Add-Ons
                </p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {visibleAddons.map((addon) => (
                    <div
                      key={addon.id}
                      className="flex items-center justify-between rounded-lg border border-[#E4DBCD] bg-white px-3.5 py-2.5 text-sm"
                    >
                      <span className="font-medium text-[#1C1917]">
                        {addon.name}
                      </span>
                      <span className="ml-2 shrink-0 font-bold text-[#8B1E1E]">
                        +{formatPrice(addon.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE8DC] pt-5">
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href={`/menu?location=${activeLocation.slug}${
                    isDraftPreview ? "&preview=draft" : ""
                  }`}
                  className="text-xs font-semibold uppercase tracking-[0.15em] text-[#1C1917] underline decoration-[#B88E44] underline-offset-4 hover:text-[#8B1E1E]"
                >
                  View Full {activeLocation.name} Menu
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveTab("large")}
                  className="text-xs font-semibold text-[#8B1E1E] underline underline-offset-4 hover:text-[#6C1414]"
                >
                  See {formatPrice(activeLocation.lunchSpecial.price)} Large Portion Lunch Special →
                </button>
              </div>
              <a
                href={activeLocation.orderingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-[#8B1E1E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#6C1414]"
              >
                Order from {activeLocation.name}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ) : (
          /* TYPE 2: LARGE PORTION LUNCH SPECIAL ($13.99) */
          <div className="mt-8 rounded-2xl border border-[#D8CFC0] bg-white p-6 sm:p-8">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="overflow-hidden rounded-xl border border-[#8B1E1E]/25 bg-[#7A1818] p-6 text-white">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F5E6C8]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Everyday 11:00 AM – 3:30 PM
                  </div>
                  <h3 className="mt-3 font-serif-display text-3xl font-semibold text-white">
                    Large Portion Lunch Special
                  </h3>
                  <p className="mt-2 text-4xl font-bold text-[#F5E6C8]">
                    {formatPrice(activeLocation.lunchSpecial.price)}
                    <span className="ml-2 text-sm font-normal text-[#EEDAD6]">
                      per meal
                    </span>
                  </p>
                  <ul className="mt-5 space-y-2.5 border-t border-white/15 pt-4 text-sm text-[#F5ECEA]">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5E6C8]" />
                      <span>
                        <strong>FREE</strong> Can of Soda or Spring Water included
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5E6C8]" />
                      <span>
                        Swap drink for <strong>Miso Soup</strong> or{" "}
                        <strong>Hot &amp; Sour Soup</strong> for +$2.50
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5E6C8]" />
                      <span>+$3.00 for an Additional Combo item</span>
                    </li>
                  </ul>
                  <div className="mt-6">
                    <a
                      href={activeLocation.orderingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-ring flex w-full items-center justify-center gap-1.5 rounded-lg bg-white px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#8B1E1E] transition hover:bg-[#FAF3E3]"
                    >
                      Order Lunch Special · {activeLocation.name}
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE8DC] pb-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8B1E1E]">
                      Choose Your Meal — 10 Large Portion Entrées
                    </p>
                    <p className="mt-0.5 text-sm text-[#57534E]">
                      Available across Times Square, Herald Square, Chelsea, Midtown East &amp; Upper East Side
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-5">
                  {LARGE_LUNCH_ENTREES.map((dish) => (
                    <div
                      key={dish.name}
                      className="group overflow-hidden rounded-xl border border-[#E4DBCD] bg-[#FAF7F2]"
                    >
                      <MediaFrame
                        src={dish.img}
                        alt={dish.name}
                        placeholderLabel={dish.name}
                        aspectClass="aspect-square"
                      />
                      <p className="p-2.5 text-center text-xs font-semibold leading-snug text-[#1C1917]">
                        {dish.name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
