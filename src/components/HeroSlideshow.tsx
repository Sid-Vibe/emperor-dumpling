"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import {
  HERO_LCP_IMAGE,
  HERO_LCP_SRCSET,
  toOptimizedImageUrl,
} from "@/lib/optimized-images";
import { OrderTriggerButton } from "./HeroOrderButton";

const HERO_SLIDES = [
  {
    src: "/assets/story/handmade-dumplings-craft.webp",
    alt: "Chef hand-folding housemade dumplings at Emperor Dumpling",
    label: "Handcrafted Daily · Housemade Dumplings",
  },
  {
    src: "/assets/spothopper/food_groups/dumpling-trio2.webp",
    alt: "Emperor Dumpling Housemade Dumplings Trio",
    label: "Steamed, Pan-Fried & Soup Dumplings",
  },
  {
    src: "/assets/interiors/dine-in-hall-1.webp",
    alt: "Emperor Dumpling warm wood-paneled Manhattan dining room",
    label: "Welcoming Manhattan Dine-In & 2nd Floor Space",
  },
  {
    src: "/assets/spothopper/food_groups/catering-spread-11.webp",
    alt: "Emperor Dumpling Corporate Catering Trays",
    label: "Corporate & Event Catering Trays",
  },
  {
    src: "/assets/spothopper/food_groups/dim-sum-steamer-baskets1.webp",
    alt: "Emperor Dumpling Bamboo Steamer Dim Sum Baskets",
    label: "Steamed Dim Sum & Soup Pork Buns",
  },
  {
    src: "/assets/spothopper/food_groups/noodle-soups1.webp",
    alt: "Taiwanese Beef Noodle and Hong Kong Wonton Noodle Soup",
    label: "Taiwanese Beef & Wonton Noodle Soups",
  },
  {
    src: "/assets/interiors/dine-in-hall-2.webp",
    alt: "Bright Manhattan dining tables and pendant lighting at Emperor Dumpling",
    label: "Modern Casual Dining Across Five Neighborhoods",
  },
  {
    src: "/assets/spothopper/food_groups/rice-and-noodle-platter-spread1.webp",
    alt: "Emperor Dumpling House Fried Rice and Pan-Fried Noodles",
    label: "House Fried Rice & Pan-Fried Noodles",
  },
  {
    src: "/assets/spothopper/food_groups/catering-spread-12.webp",
    alt: "Emperor Dumpling Hot Entrée Catering Spread",
    label: "Fresh Entrée Spreads for Groups & Offices",
  },
  {
    src: "/assets/spothopper/drinks/specialty-drinks2.webp",
    alt: "Emperor Dumpling Signature Bubble Teas and Fruit Teas",
    label: "Brown Sugar Boba & Fruit Refresh Teas",
  },
  {
    src: "/assets/interiors/dine-in-hall-3.webp",
    alt: "Spacious Emperor Dumpling seating area in Manhattan",
    label: "Relaxed Group & Neighborhood Dining",
  },
];

export function HeroSlideshow({
  brandName,
  headline,
  subheadline,
  primaryCta,
  secondaryCta,
  customHeroImageUrl,
  previewSuffix,
}: {
  brandName: string;
  headline: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string;
  customHeroImageUrl?: string;
  previewSuffix: string;
}) {
  const optimizedCustomUrl = toOptimizedImageUrl(customHeroImageUrl);
  const slides =
    optimizedCustomUrl &&
    customHeroImageUrl !== "/assets/spothopper/interior/interior-exterior1.jpg" &&
    !HERO_SLIDES.some((s) => s.src === optimizedCustomUrl)
      ? [
          {
            src: optimizedCustomUrl,
            alt: `${brandName} Featured Dish`,
            label: "Featured Selection",
          },
          ...HERO_SLIDES,
        ]
      : HERO_SLIDES;

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [mountedIndices, setMountedIndices] = useState<number[]>([0]);

  useEffect(() => {
    const nextIdx = (index + 1) % slides.length;
    setMountedIndices((prev) => {
      const hasCurrent = prev.includes(index);
      const hasNext = prev.includes(nextIdx);
      if (hasCurrent && hasNext) return prev;
      const updated = [...prev];
      if (!hasCurrent) updated.push(index);
      if (!hasNext) updated.push(nextIdx);
      return updated;
    });
  }, [index, slides.length]);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setPaused(true);
    }
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const prevSlide = () =>
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % slides.length);

  return (
    <section
      aria-label="Featured Food, Interiors and Catering Slideshow"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex min-h-[80vh] items-end overflow-hidden bg-[#171311] text-white sm:min-h-[86vh]"
    >
      {/* Video-style Crossfading + Alternating Ken Burns Zoom Slides */}
      {slides.map((slide, i) => {
        if (!mountedIndices.includes(i)) return null;
        const isActive = i === index;
        const isLcp = i === 0 && slide.src === HERO_LCP_IMAGE;
        const zoomAnim =
          i % 2 === 0 ? "animate-kenburns-in" : "animate-kenburns-out";
        return (
          <img
            key={slide.src}
            src={slide.src}
            srcSet={isLcp ? HERO_LCP_SRCSET : undefined}
            sizes={isLcp ? "100vw" : undefined}
            alt={slide.alt}
            loading={i === 0 ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={i === 0 ? "high" : undefined}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
              isActive
                ? `opacity-100 ${zoomAnim}`
                : "pointer-events-none opacity-0"
            }`}
          />
        );
      })}

      {/* Layered Readability Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#14100E]/92 via-[#14100E]/42 to-[#14100E]/45"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#14100E]/82 via-[#14100E]/35 to-transparent"
      />

      <div className="editorial-container relative z-10 flex w-full flex-col justify-between gap-8 pb-10 pt-36 sm:pb-14 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <p className="text-sm font-medium tracking-wide text-[#F5E6C8] sm:text-base">
            Housemade Dumplings across Five Manhattan Locations, New York
          </p>
          <h1 className="mt-2.5 text-4xl font-bold leading-[1.08] tracking-tight text-white drop-shadow-xs sm:text-5xl lg:text-[54px]">
            {brandName}: {headline}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#F1EAE0] sm:text-lg">
            {subheadline}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <OrderTriggerButton
              label={primaryCta}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-[#A31B1B] px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#821313]"
            />
            <Link
              href={`/menu${previewSuffix}`}
              className="focus-ring inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/65 bg-[#171311]/55 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white hover:text-[#1C1917]"
            >
              {secondaryCta}
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Hero Slideshow Controls (Bottom-Right) */}
        <div className="flex flex-col items-start gap-2.5 lg:items-end">
          <p className="rounded-md bg-[#14100E]/75 px-3 py-1 text-xs font-medium tracking-wide text-[#F5E6C8] backdrop-blur-xs">
            {slides[index].label}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
              className="focus-ring flex h-10 w-10 items-center justify-center rounded-lg border border-white/35 bg-[#14100E]/65 text-white backdrop-blur-xs transition hover:bg-white hover:text-[#171311]"
            >
              {paused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous hero photo"
              className="focus-ring flex h-10 w-10 items-center justify-center rounded-lg border border-white/35 bg-[#14100E]/65 text-white backdrop-blur-xs transition hover:bg-white hover:text-[#171311]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex items-center px-0.5">
              {slides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Slide ${i + 1}: ${s.label}`}
                  className="focus-ring flex h-8 items-center justify-center px-1"
                >
                  <span
                    className={`block h-2 rounded-full transition-all ${
                      i === index
                        ? "w-6 bg-[#D4AF6A]"
                        : "w-2 bg-white/45 hover:bg-white/80"
                    }`}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next hero photo"
              className="focus-ring flex h-10 w-10 items-center justify-center rounded-lg border border-white/35 bg-[#14100E]/65 text-white backdrop-blur-xs transition hover:bg-white hover:text-[#171311]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
