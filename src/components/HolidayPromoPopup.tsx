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

    let shown = false;
    let delayTimer: number | undefined;

    const showPopup = () => {
      if (shown) return;
      shown = true;
      cleanup();
      setOpen(true);
    };

    const scheduleAfterLoad = () => {
      if (shown) return;
      // Wait 4s after full load (or show immediately on first user interaction)
      // so initial page load, LCP, and CLS stay completely clean.
      delayTimer = window.setTimeout(showPopup, 4000);
      window.addEventListener("scroll", showPopup, { passive: true, once: true });
      window.addEventListener("pointerdown", showPopup, {
        passive: true,
        once: true,
      });
      window.addEventListener("keydown", showPopup, { once: true });
    };

    const cleanup = () => {
      if (delayTimer !== undefined) window.clearTimeout(delayTimer);
      window.removeEventListener("load", scheduleAfterLoad);
      window.removeEventListener("scroll", showPopup);
      window.removeEventListener("pointerdown", showPopup);
      window.removeEventListener("keydown", showPopup);
    };

    if (document.readyState === "complete") {
      scheduleAfterLoad();
    } else {
      window.addEventListener("load", scheduleAfterLoad, { once: true });
    }

    return cleanup;
  }, [disabled]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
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
          className="focus-ring absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/65 text-white transition hover:bg-black/85"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="aspect-[4/5] max-h-[70vh] w-full bg-[#3B0A0A]">
          <img
            src="/assets/promos/holiday-dumpling-box.webp"
            width={900}
            height={1125}
            loading="eager"
            decoding="async"
            alt="Exclusively at our Times Square Location — Holiday Dumpling Box, Dec 20 to Jan 5. 10 dumplings, 5 flavors: Spices Beef, Vegetarian, Chicken, Shrimp, Pork and Chives. Steamed $15, Pan-Fried $16."
            className="block h-full w-full object-contain"
          />
        </div>

        <div className="flex flex-col gap-2 border-t border-[#D4AF6A]/30 bg-[#1C1412] p-3.5 sm:flex-row">
          <a
            href={timesSquareOrderingUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={dismiss}
            className="focus-ring inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#A31B1B] px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#821313]"
          >
            Order Times Square Box
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <Link
            href="/locations/times-square"
            onClick={dismiss}
            className="focus-ring inline-flex items-center justify-center rounded-lg border border-[#D4AF6A]/50 bg-transparent px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[#FAF3E3] transition hover:bg-white/10"
          >
            Times Square Info
          </Link>
        </div>
      </div>
    </div>
  );
}
