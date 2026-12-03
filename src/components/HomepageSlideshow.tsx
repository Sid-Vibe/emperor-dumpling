"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SLIDES = [
  {
    src: "/assets/spothopper/food_groups/catering-spread-11.jpg",
    category: "Catering Trays",
    title: "Corporate & Office Catering Spreads",
    caption:
      "Hot entrée trays, fried rice, and steamed white rice prepared for Manhattan office lunches and meetings.",
    href: "/catering",
    ctaLabel: "Inquire About Catering",
  },
  {
    src: "/assets/spothopper/food_groups/dumpling-trio2.jpg",
    category: "Housemade Dumplings",
    title: "Steamed, Pan-Fried & Soup Dumplings",
    caption:
      "Prepared in-house with classic pork & chives, pork & bok choy, chicken, shrimp, and vegetarian fillings.",
    href: "/menu?category=housemade-dumplings",
    ctaLabel: "Explore Dumplings",
  },
  {
    src: "/assets/spothopper/food_groups/dim-sum-steamer-baskets1.jpg",
    category: "Dim Sum & Buns",
    title: "Bamboo Steamer Classics",
    caption:
      "Soup pork buns, roast pork buns, pork & shrimp siu mai, and crystal shrimp dumplings.",
    href: "/menu?category=appetizers",
    ctaLabel: "View Dim Sum",
  },
  {
    src: "/assets/spothopper/food_groups/catering-spread-12.jpg",
    category: "Group Dining",
    title: "Full-Size Catering Entrée Trays",
    caption:
      "General Tso’s Chicken, Mongolian Beef, Pepper Steak, Chicken Broccoli, and House Fried Rice.",
    href: "/catering",
    ctaLabel: "Book Group Catering",
  },
  {
    src: "/assets/spothopper/food_groups/rice-and-noodle-platter-spread1.jpg",
    category: "Noodles & Fried Rice",
    title: "Shareable Rice & Noodle Platters",
    caption:
      "Wok-tossed House Fried Rice, crispy chicken, and stir-fried noodles made fresh to order.",
    href: "/menu?category=pan-fried-noodles",
    ctaLabel: "View Noodles & Rice",
  },
  {
    src: "/assets/spothopper/food_groups/noodle-soups1.jpg",
    category: "Soup Noodles",
    title: "Taiwanese Beef & Hong Kong Wonton Noodles",
    caption:
      "Rich braised beef soup noodles and light pork-broth wonton noodle bowls.",
    href: "/menu?category=soup-noodles",
    ctaLabel: "Explore Soup Noodles",
  },
  {
    src: "/assets/food/main-menu/general-tso-s-chicken.jpg",
    category: "Chinese Entrées",
    title: "General Tso’s Chicken & Rice Bowls",
    caption:
      "Crispy favorites and over-rice bowls built for fast Manhattan lunches and dinners.",
    href: "/menu?category=chinese-entrees",
    ctaLabel: "View Entrées",
  },
  {
    src: "/assets/spothopper/drinks/specialty-drinks1.jpg",
    category: "Beverages",
    title: "Signature Bubble Teas & Fruit Refreshers",
    caption:
      "Brown sugar boba milk tea, passion fruit teas, and creamy fruit smoothies.",
    href: "/menu?category=beverages",
    ctaLabel: "See Drinks",
  },
];

export function HomepageSlideshow({
  isDraftPreview = false,
}: {
  isDraftPreview?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = SLIDES[index];
  const previewParam = isDraftPreview
    ? current.href.includes("?")
      ? "&preview=draft"
      : "?preview=draft"
    : "";

  const goPrev = () =>
    setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const goNext = () => setIndex((prev) => (prev + 1) % SLIDES.length);

  return (
    <section
      aria-label="Culinary and Catering Photo Gallery"
      className="border-y border-[#E4DBCD] bg-white py-16 lg:py-20"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="editorial-container">
        <div className="flex flex-col justify-between gap-4 border-b border-[#EFE8DC] pb-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
              From Our Kitchen & Catering Trays
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917] sm:text-4xl">
              Freshly Prepared Across Every Dish
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous dish photo"
              className="focus-ring flex h-10 w-10 items-center justify-center border border-[#D8CFC0] bg-[#FAF7F2] text-[#1C1917] transition hover:border-[#8B1E1E] hover:text-[#8B1E1E]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="min-w-12 text-center text-xs font-semibold text-[#57534E]">
              {index + 1} / {SLIDES.length}
            </span>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next dish photo"
              className="focus-ring flex h-10 w-10 items-center justify-center border border-[#D8CFC0] bg-[#FAF7F2] text-[#1C1917] transition hover:border-[#8B1E1E] hover:text-[#8B1E1E]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Main Slide Frame */}
        <div className="mt-8 grid items-center gap-8 border border-[#E4DBCD] bg-[#FAF7F2] lg:grid-cols-12">
          <div className="relative overflow-hidden bg-[#171311] lg:col-span-8">
            <img
              src={current.src}
              alt={current.title}
              className="aspect-[16/10] w-full object-cover transition-opacity duration-500"
            />
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
                {current.category}
              </p>
              <h3 className="mt-2 font-serif-display text-3xl font-semibold leading-tight text-[#1C1917]">
                {current.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#44403C]">
                {current.caption}
              </p>
            </div>

            <div className="mt-7 space-y-5">
              <Link
                href={`${current.href}${previewParam}`}
                className="focus-ring inline-flex items-center gap-2 rounded-lg bg-[#A31B1B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#821313]"
              >
                {current.ctaLabel}
                <ChevronRight className="h-4 w-4" />
              </Link>

              <div className="flex items-center gap-1.5">
                {SLIDES.map((s, i) => (
                  <button
                    key={s.src}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`View slide ${i + 1}: ${s.title}`}
                    className={`h-2 transition-all ${
                      i === index
                        ? "w-7 bg-[#8B1E1E]"
                        : "w-2 bg-[#D8CFC0] hover:bg-[#A8A096]"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Thumbnail Strip */}
        <div className="mt-4 grid grid-cols-4 gap-2.5 sm:grid-cols-8">
          {SLIDES.map((s, i) => (
            <button
              key={s.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Select ${s.title}`}
              className={`focus-ring overflow-hidden border-2 transition ${
                i === index
                  ? "border-[#8B1E1E] opacity-100"
                  : "border-transparent opacity-65 hover:opacity-100"
              }`}
            >
              <img
                src={s.src}
                alt={s.title}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
