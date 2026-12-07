import { haversineMiles } from "./utils";

export interface RadiusCheckResult {
  checked: boolean;
  withinRadius: boolean;
  distanceMiles: number | null;
  matchedLabel?: string;
}

export async function checkNycAddressRadius(params: {
  address: string;
  storeLat: number;
  storeLng: number;
  maxMiles: number;
}): Promise<RadiusCheckResult> {
  const query = params.address.trim();
  if (!query) {
    return { checked: false, withinRadius: false, distanceMiles: null };
  }

  const normalized = /new york|nyc|\bny\b|manhattan|brooklyn|queens/i.test(query)
    ? query
    : `${query}, New York, NY`;

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=${encodeURIComponent(
      normalized
    )}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(url, {
      headers: {
        "User-Agent": "EmperorDumplingCatering/1.0 (https://emperor-dumpling.com)",
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return { checked: false, withinRadius: true, distanceMiles: null };
    }
    const results = (await res.json()) as Array<{
      lat: string;
      lon: string;
      display_name?: string;
    }>;
    if (!Array.isArray(results) || results.length === 0) {
      return { checked: false, withinRadius: true, distanceMiles: null };
    }

    const lat = Number(results[0].lat);
    const lng = Number(results[0].lon);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return { checked: false, withinRadius: true, distanceMiles: null };
    }

    const miles =
      Math.round(haversineMiles(params.storeLat, params.storeLng, lat, lng) * 100) /
      100;
    return {
      checked: true,
      withinRadius: miles <= params.maxMiles,
      distanceMiles: miles,
      matchedLabel: results[0].display_name,
    };
  } catch {
    return { checked: false, withinRadius: true, distanceMiles: null };
  }
}
