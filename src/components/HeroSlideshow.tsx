"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { OrderTriggerButton } from "./HeroOrderButton";

const HERO_SLIDES = [
  {
    src: "/assets/spothopper/food_groups/dumpling-trio2.jpg",
    alt: "Emperor Dumpling Housemade Dumplings Trio",
    label: "Housemade Dumplings Trio",
  },
  {
    src: "/assets/spothopper/food_groups/catering-spread-11.jpg",
    alt: "Emperor Dumpling Corporate Catering Trays",
    label: "Corporate & Event Catering Trays",
  },
  {
    src: "/assets/spothopper/food_groups/dim-sum-steamer-baskets1.jpg",
    alt: "Emperor Dumpling Bamboo Steamer Dim Sum Baskets",
    label: "Steamed Dim Sum & Soup Pork Buns",
  },
  {
    src: "/assets/spothopper/food_groups/noodle-soups1.jpg",
    alt: "Taiwanese Beef Noodle and Hong Kong Wonton Noodle Soup",
    label: "Taiwanese Beef & Wonton Noodle Soups",
  },
  {
    src: "/assets/spothopper/food_groups/rice-and-noodle-platter-spread1.jpg",
    alt: "Emperor Dumpling House Fried Rice and Pan-Fried Noodles",
    label: "House Fried Rice & Pan-Fried Noodles",
  },
  {
    src: "/assets/spothopper/food_groups/catering-spread-12.jpg",
    alt: "Emperor Dumpling Hot Entrée Catering Spread",
    label: "Fresh Entrée Trays for Groups",
  },
  {
    src: "/assets/spothopper/drinks/specialty-drinks1.jpg",
    alt: "Emperor Dumpling Signature Bubble Teas and Fruit Teas",
    label: "Signature Bubble & Fruit Teas",
  },
  {
    src: "/assets/spothopper/interior/interior-exterior1.jpg",
    alt: "Emperor Dumpling Manhattan Dining Room",
    label: "Manhattan Dining Room",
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
  const slides =
    customHeroImageUrl &&
    customHeroImageUrl !== "/assets/spothopper/interior/interior-exterior1.jpg" &&
    !HERO_SLIDES.some((s) => s.src === customHeroImageUrl)
      ? [
          {
            src: customHeroImageUrl,
            alt: `${brandName} Featured Dish`,
            label: "Featured Selection",
          },
          ...HERO_SLIDES,
        ]
      : HERO_SLIDES;

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const prevSlide = () =>
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % slides.length);

  return (
    <section
      aria-label="Featured Food and Catering Slideshow"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex min-h-[78vh] items-end overflow-hidden bg-[#171311] text-white sm:min-h-[84vh]"
    >
      {/* Crossfading Full-Bleed Slides */}
      {slides.map((slide, i) => (
        <img
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          loading={i === 0 ? "eager" : "lazy"}
          decoding={i === 0 ? "sync" : "async"}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
            i === index ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />
      ))}

      {/* Layered Readability Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#14100E]/92 via-[#14100E]/45 to-[#14100E]/50"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#14100E]/80 via-[#14100E]/35 to-transparent"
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
          <p className="rounded-md bg-[#14100E]/70 px-3 py-1 text-xs font-medium tracking-wide text-[#F5E6C8] backdrop-blur-xs">
            {slides[index].label}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous hero photo"
              className="focus-ring flex h-9 w-9 items-center justify-center rounded-lg border border-white/35 bg-[#14100E]/65 text-white backdrop-blur-xs transition hover:bg-white hover:text-[#171311]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5 px-1">
              {slides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Slide ${i + 1}: ${s.label}`}
                  className={`h-2 rounded-full transition-all ${
                    i === index
                      ? "w-6 bg-[#D4AF6A]"
                      : "w-2 bg-white/45 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next hero photo"
              className="focus-ring flex h-9 w-9 items-center justify-center rounded-lg border border-white/35 bg-[#14100E]/65 text-white backdrop-blur-xs transition hover:bg-white hover:text-[#171311]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
