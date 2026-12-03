"use client";

import { ShoppingBag } from "lucide-react";
import { useSite } from "./SiteContext";

export function OrderTriggerButton({
  label = "Order Online",
  locationSlug,
  className = "",
}: {
  label?: string;
  locationSlug?: string;
  className?: string;
}) {
  const { openOrderModal } = useSite();
  return (
    <button
      type="button"
      onClick={() => openOrderModal(locationSlug)}
      className={
        className ||
        "focus-ring inline-flex items-center justify-center gap-2 bg-[#8B1E1E] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#6C1414]"
      }
    >
      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}
