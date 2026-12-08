"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Compass,
  MapPin,
  Navigation,
  X,
} from "lucide-react";
import { useSite } from "./SiteContext";
import { getFullAddress, haversineMiles } from "@/lib/utils";

export function OrderOnlineModal() {
  const {
    locations,
    selectedLocationSlug,
    setSelectedLocationSlug,
    isOrderModalOpen,
    closeOrderModal,
    isDraftPreview,
  } = useSite();

  const [distances, setDistances] = useState<Record<string, number> | null>(
    null
  );
  const [geoState, setGeoState] = useState<
    "idle" | "locating" | "located" | "denied"
  >("idle");
  const [nearestSlug, setNearestSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!isOrderModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeOrderModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOrderModalOpen, closeOrderModal]);

  if (!isOrderModalOpen) return null;

  const handleFindNearest = () => {
    if (!("geolocation" in navigator)) {
      setGeoState("denied");
      return;
    }
    setGeoState("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextDistances: Record<string, number> = {};
        let closestSlug = locations[0]?.slug || "";
        let minDist = Number.POSITIVE_INFINITY;

        for (const loc of locations) {
          const miles = haversineMiles(
            pos.coords.latitude,
            pos.coords.longitude,
            loc.coordinates.lat,
            loc.coordinates.lng
          );
          nextDistances[loc.slug] = miles;
          if (miles < minDist) {
            minDist = miles;
            closestSlug = loc.slug;
          }
        }
        setDistances(nextDistances);
        setNearestSlug(closestSlug);
        if (closestSlug) {
          setSelectedLocationSlug(closestSlug);
        }
        setGeoState("located");
      },
      () => {
        setGeoState("denied");
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const orderedLocations = distances
    ? [...locations].sort(
        (a, b) => (distances[a.slug] ?? 999) - (distances[b.slug] ?? 999)
      )
    : locations;

  const previewQuery = isDraftPreview ? "?preview=draft" : "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={closeOrderModal}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#D8CFC0] bg-[#FAF7F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#E4DBCD] bg-[#FAF7F2]/95 px-6 py-5 backdrop-blur-xs">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
              Direct Online Ordering
            </p>
            <h2
              id="order-modal-title"
              className="mt-1 font-serif-display text-2xl font-semibold text-[#1C1917] sm:text-3xl"
            >
              Select Your Manhattan Location
            </h2>
            <p className="mt-1 text-sm text-[#57534E]">
              No website account required. Choose a store to order directly.
            </p>
          </div>
          <button
            type="button"
            onClick={closeOrderModal}
            aria-label="Close ordering window"
            className="focus-ring flex h-9 w-9 items-center justify-center border border-[#E4DBCD] bg-white text-[#44403C] transition hover:border-[#1C1917] hover:text-[#1C1917]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-[#E4DBCD] bg-[#F2EBE0] px-4 py-3">
            <div className="flex items-center gap-2.5 text-sm text-[#44403C]">
              <Compass className="h-4 w-4 shrink-0 text-[#8B1E1E]" />
              <span>
                {geoState === "located" && nearestSlug
                  ? "Sorted by distance from your current location."
                  : geoState === "denied"
                    ? "Location access was unavailable. Select any Manhattan storefront below."
                    : "Want help choosing? Find the closest Manhattan store."}
              </span>
            </div>
            <button
              type="button"
              onClick={handleFindNearest}
              disabled={geoState === "locating"}
              className="focus-ring inline-flex items-center gap-1.5 border border-[#1C1917] bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#1C1917] transition hover:bg-[#1C1917] hover:text-white disabled:opacity-60"
            >
              <Navigation className="h-3.5 w-3.5" />
              {geoState === "locating"
                ? "Locating..."
                : "Find Nearest Location"}
            </button>
          </div>

          <div className="space-y-3">
            {orderedLocations.map((loc) => {
              const isSelected = loc.slug === selectedLocationSlug;
              const isNearest = loc.slug === nearestSlug;
              const dist = distances?.[loc.slug];

              return (
                <div
                  key={loc.slug}
                  className={`border transition ${
                    isSelected
                      ? "border-[#8B1E1E] bg-white shadow-xs"
                      : "border-[#E4DBCD] bg-white/80 hover:border-[#C7BBA7]"
                  } p-4`}
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div
                      className="cursor-pointer"
                      onClick={() => setSelectedLocationSlug(loc.slug)}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif-display text-xl font-semibold text-[#1C1917]">
                          {loc.name}
                        </h3>
                        {isNearest && (
                          <span className="border border-[#B88E44]/50 bg-[#FAF3E3] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8C6621]">
                            Nearest ({dist?.toFixed(2)} mi)
                          </span>
                        )}
                        {!isNearest && dist !== undefined && (
                          <span className="text-xs text-[#78716C]">
                            {dist.toFixed(2)} mi away
                          </span>
                        )}
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8B1E1E]">
                            <Check className="h-3 w-3" /> Selected
                          </span>
                        )}
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-[#44403C]">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8B1E1E]" />
                        {getFullAddress(loc)}
                      </p>
                      <p className="mt-1 text-xs text-[#78716C]">
                        {loc.hours.trim()
                          ? `Hours: ${loc.hours}`
                          : "Hours: Daily 10:30 AM – 10:00 PM"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      <a
                        href={loc.mapsDirectionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-ring inline-flex items-center gap-1 border border-[#E4DBCD] bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#44403C] transition hover:border-[#1C1917] hover:text-[#1C1917]"
                      >
                        Directions
                      </a>
                      <Link
                        href={`/locations/${loc.slug}${previewQuery}`}
                        onClick={closeOrderModal}
                        className="focus-ring inline-flex items-center gap-1 border border-[#E4DBCD] bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#44403C] transition hover:border-[#1C1917] hover:text-[#1C1917]"
                      >
                        Menu & Info
                      </Link>
                      <a
                        href={loc.orderingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setSelectedLocationSlug(loc.slug)}
                        className="focus-ring inline-flex items-center gap-1.5 bg-[#8B1E1E] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#6C1414]"
                      >
                        Order Here
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
