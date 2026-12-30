"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { VerifiedReview } from "@/lib/types";
import { GoogleMark } from "./SocialIcons";

export function ReviewsShowcase({ reviews }: { reviews: VerifiedReview[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || reviews.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % reviews.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [paused, reviews.length]);

  if (reviews.length === 0) return null;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mt-10"
    >
      <div className="grid gap-6 md:grid-cols-3">
        {reviews.map((rev, idx) => {
          const highlighted = idx === activeIndex;
          return (
            <blockquote
              key={rev.id}
              onClick={() => setActiveIndex(idx)}
              className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-6 transition-all duration-500 ${
                highlighted
                  ? "-translate-y-1 border-[#8B1E1E] bg-white shadow-lg"
                  : "border-[#E4DBCD] bg-[#FAF7F2] hover:-translate-y-0.5 hover:border-[#C5A467] hover:bg-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DBCD] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#44403C]">
                    <GoogleMark className="h-3.5 w-3.5" />
                    <span>{rev.sourceLabel || "Google Review"}</span>
                  </div>
                  <div
                    role="img"
                    className="flex items-center gap-0.5 text-[#D49B27]"
                    aria-label="5 out of 5 stars"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className="h-3.5 w-3.5 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>

                <p className="mt-4 font-serif-display text-xl leading-relaxed text-[#1C1917]">
                  “{rev.quote}”
                </p>
              </div>

              <footer className="mt-6 flex items-center justify-between border-t border-[#E4DBCD] pt-4 text-xs text-[#57534E]">
                <div>
                  <p className="font-semibold text-[#1C1917]">
                    {rev.authorName}
                  </p>
                  <p>{rev.locationName}</p>
                </div>
                <span className="rounded bg-[#FAF3E3] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8B1E1E]">
                  {rev.dateLabel}
                </span>
              </footer>
            </blockquote>
          );
        })}
      </div>

      {reviews.length > 1 && (
        <div className="mt-5 flex items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setActiveIndex(
                (prev) => (prev - 1 + reviews.length) % reviews.length
              )
            }
            aria-label="Previous review"
            className="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-[#D8CFC0] bg-white text-[#1C1917] transition hover:border-[#8B1E1E] hover:text-[#8B1E1E]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          {reviews.map((r, idx) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Highlight review by ${r.authorName}`}
              className="focus-ring flex h-8 items-center justify-center px-1.5"
            >
              <span
                className={`block h-2 rounded-full transition-all ${
                  idx === activeIndex
                    ? "w-6 bg-[#8B1E1E]"
                    : "w-2 bg-[#D8CFC0] hover:bg-[#8B1E1E]/60"
                }`}
              />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % reviews.length)}
            aria-label="Next review"
            className="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-[#D8CFC0] bg-white text-[#1C1917] transition hover:border-[#8B1E1E] hover:text-[#8B1E1E]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
