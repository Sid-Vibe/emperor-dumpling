import { NextResponse } from "next/server";
import { getPublishedContent } from "@/lib/cms-store";
import { checkNycAddressRadius } from "@/lib/delivery-radius";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const locationSlug = (searchParams.get("locationSlug") || "times-square").trim();
  const address = (searchParams.get("address") || "").trim();

  if (!address || address.length < 4) {
    return NextResponse.json(
      { error: "Enter a street address or ZIP code." },
      { status: 400 }
    );
  }

  const content = await getPublishedContent();
  const loc =
    content.locations.find((l) => l.slug === locationSlug) ||
    content.locations[0];
  const maxMiles = content.catering.orderConfig?.deliveryRadiusMiles ?? 5;

  const result = await checkNycAddressRadius({
    address,
    storeLat: loc.coordinates.lat,
    storeLng: loc.coordinates.lng,
    maxMiles,
  });

  return NextResponse.json({
    ...result,
    maxMiles,
    storeName: loc.name,
  });
}
