"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Compass, MapPin, Navigation } from "lucide-react";
import type { LocationData } from "@/lib/types";
import { useSite } from "./SiteContext";
import { getFullAddress, haversineMiles, toTelHref } from "@/lib/utils";
import { MediaFrame } from "./MediaFrame";

export function LocationsFinderClient({
  locations,
}: {
  locations: LocationData[];
}) {
  const { isDraftPreview, setSelectedLocationSlug } = useSite();
  const [distances, setDistances] = useState<Record<string, number> | null>(
    null
  );
  const [nearestSlug, setNearestSlug] = useState<string | null>(null);
  const [geoStatus, setGeoStatus] = useState<
    "idle" | "locating" | "ready" | "denied"
  >("idle");

  const previewSuffix = isDraftPreview ? "?preview=draft" : "";

  const handleFindNearest = () => {
    if (!("geolocation" in navigator)) {
      setGeoStatus("denied");
      return;
    }
    setGeoStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next: Record<string, number> = {};
        let bestSlug = locations[0]?.slug || "";
        let bestDist = Number.POSITIVE_INFINITY;
        for (const loc of locations) {
          const miles = haversineMiles(
            pos.coords.latitude,
            pos.coords.longitude,
            loc.coordinates.lat,
            loc.coordinates.lng
          );
          next[loc.slug] = miles;
          if (miles < bestDist) {
            bestDist = miles;
            bestSlug = loc.slug;
          }
        }
        setDistances(next);
        setNearestSlug(bestSlug);
        if (bestSlug) setSelectedLocationSlug(bestSlug);
        setGeoStatus("ready");
      },
      () => setGeoStatus("denied"),
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const ordered = distances
    ? [...locations].sort(
        (a, b) => (distances[a.slug] ?? 999) - (distances[b.slug] ?? 999)
      )
    : locations;

  return (
    <div className="editorial-container py-12 lg:py-16">
      <div className="mb-10 flex flex-col justify-between gap-4 border border-[#E4DBCD] bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3 text-sm text-[#44403C]">
          <Compass className="h-5 w-5 shrink-0 text-[#8B1E1E]" />
          <span>
            {geoStatus === "ready"
              ? "Locations sorted by distance from your current Manhattan position."
              : geoStatus === "denied"
                ? "Location permission unavailable. Browse all five Manhattan locations below."
                : "Optionally share your location to sort storefronts by distance."}
          </span>
        </div>
        <button
          type="button"
          onClick={handleFindNearest}
          disabled={geoStatus === "locating"}
          className="focus-ring inline-flex shrink-0 items-center gap-2 border border-[#1C1917] bg-[#FAF7F2] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#1C1917] transition hover:bg-[#1C1917] hover:text-white disabled:opacity-60"
        >
          <Navigation className="h-3.5 w-3.5" />
          {geoStatus === "locating" ? "Locating..." : "Find Nearest Store"}
        </button>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {ordered.map((loc) => {
          const isNearest = loc.slug === nearestSlug;
          const dist = distances?.[loc.slug];
          return (
            <article
              key={loc.slug}
              className={`flex flex-col border bg-white transition ${
                isNearest
                  ? "border-[#8B1E1E] shadow-sm"
                  : "border-[#E4DBCD] hover:border-[#1C1917]"
              }`}
            >
              <MediaFrame
                src={loc.storePhotoUrl}
                alt={loc.storePhotoAlt}
                placeholderLabel={`${loc.name} Storefront`}
                aspectClass="aspect-[16/9]"
              />
              <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8C6621]">
                      {loc.neighborhoodTag}
                    </p>
                    {isNearest && dist !== undefined && (
                      <span className="border border-[#B88E44]/50 bg-[#FAF3E3] px-2.5 py-0.5 text-[11px] font-semibold text-[#8C6621]">
                        Nearest · {dist.toFixed(2)} mi
                      </span>
                    )}
                    {!isNearest && dist !== undefined && (
                      <span className="text-xs text-[#78716C]">
                        {dist.toFixed(2)} mi away
                      </span>
                    )}
                  </div>

                  <h2 className="mt-1 font-serif-display text-3xl font-semibold text-[#1C1917]">
                    {loc.name}
                  </h2>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-[#44403C]">
                    <MapPin className="h-4 w-4 shrink-0 text-[#8B1E1E]" />
                    {getFullAddress(loc)}
                  </p>

                  <dl className="mt-5 grid gap-2 border-t border-[#EFE8DC] pt-4 text-xs text-[#57534E]">
                    <div className="flex justify-between gap-4">
                      <dt className="font-semibold text-[#1C1917]">Hours</dt>
                      <dd className="text-right">
                        {loc.hours.trim() || "Daily 10:30 AM – 10:00 PM"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-semibold text-[#1C1917]">Phone</dt>
                      <dd className="text-right">
                        {loc.phone.trim() ? (
                          <a
                            href={toTelHref(loc.phone)}
                            className="font-medium text-[#1C1917] underline hover:text-[#8B1E1E]"
                          >
                            {loc.phone}
                          </a>
                        ) : (
                          "Direct line available in-store"
                        )}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-semibold text-[#1C1917]">
                        Lunch Box Tiers
                      </dt>
                      <dd className="text-right font-medium text-[#1C1917]">
                        ${loc.lunchBoxPricing.classic.toFixed(2)} / $
                        {loc.lunchBoxPricing.deluxe.toFixed(2)} / $
                        {loc.lunchBoxPricing.ultimate.toFixed(2)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#EFE8DC] pt-5">
                  <a
                    href={loc.orderingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setSelectedLocationSlug(loc.slug)}
                    className="focus-ring inline-flex flex-1 items-center justify-center gap-1.5 bg-[#8B1E1E] px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#6C1414]"
                  >
                    Order Online
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={loc.mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring inline-flex items-center justify-center border border-[#E4DBCD] bg-[#FAF7F2] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#1C1917] transition hover:border-[#1C1917]"
                  >
                    Directions
                  </a>
                  <Link
                    href={`/locations/${loc.slug}${previewSuffix}`}
                    className="focus-ring inline-flex items-center justify-center border border-[#E4DBCD] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#1C1917] transition hover:border-[#1C1917]"
                  >
                    Location Page
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
