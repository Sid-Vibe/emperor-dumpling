import type { MetadataRoute } from "next";
import { getPublishedContent } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://emperor-dumpling.com";
  const content = await getPublishedContent();
  const lastModified = new Date(content.updatedAt || Date.now());

  const staticRoutes = [
    "",
    "/menu",
    "/locations",
    "/catering",
    "/our-story",
    "/rewards",
    "/contact",
    "/privacy-policy",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const locationRoutes = content.locations.map((loc) => ({
    url: `${baseUrl}/locations/${loc.slug}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...locationRoutes];
}
