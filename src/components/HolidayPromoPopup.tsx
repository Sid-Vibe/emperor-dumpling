"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";

const STORAGE_KEY = "ed_holiday_box_2026_dismissed";
// Expires Jan 5, 2027 11:59:59 PM EST (Jan 6, 2027 04:59:59 UTC)
const PROMO_EXPIRES_AT_MS = Date.parse("2027-01-06T04:59:59Z");

interface HolidayPromoPopupProps {
  timesSquareOrderingUrl: string;
  disabled?: boolean;
}

export function HolidayPromoPopup({
  timesSquareOrderingUrl,
  disabled = false,
}: HolidayPromoPopupProps) {
  const [open, setOpen] = useState(false);

  const dismiss = useCallback(() => {
    setOpen(false);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }, []);

  useEffect(() => {
    if (disabled || Date.now() > PROMO_EXPIRES_AT_MS) return;

    let alreadyDismissed = false;
    try {
      alreadyDismissed = window.sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      alreadyDismissed = false;
    }
    if (alreadyDismissed) return;

    const timer = window.setTimeout(() => {
      setOpen(true);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [disabled]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, dismiss]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Holiday Dumpling Box — Exclusively at Times Square"
      onClick={dismiss}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[440px] overflow-hidden rounded-2xl border border-[#D4AF6A]/60 bg-[#3B0A0A] shadow-2xl"
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close holiday special popup"
          className="focus-ring absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/65 text-white transition hover:bg-black/85"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <img
          src="/assets/promos/holiday-dumpling-box.webp"
          alt="Exclusively at our Times Square Location — Holiday Dumpling Box, Dec 20 to Jan 5. 10 dumplings, 5 flavors: Spices Beef, Vegetarian, Chicken, Shrimp, Pork and Chives. Steamed $15, Pan-Fried $16."
          className="block max-h-[72vh] w-full bg-[#3B0A0A] object-contain"
        />

        <div className="flex flex-col gap-2 border-t border-[#D4AF6A]/30 bg-[#1C1412] p-3.5 sm:flex-row">
          <a
            href={timesSquareOrderingUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={dismiss}
            className="focus-ring inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#A31B1B] px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#821313]"
          >
            Order Times Square Box
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <Link
            href="/locations/times-square"
            onClick={dismiss}
            className="focus-ring inline-flex items-center justify-center rounded-lg border border-[#D4AF6A]/50 bg-transparent px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-[#FAF3E3] transition hover:bg-white/10"
          >
            Times Square Info
          </Link>
        </div>
      </div>
    </div>
  );
}
