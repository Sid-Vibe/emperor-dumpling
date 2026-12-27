import type { MetadataRoute } from "next";
import { getPublishedContent } from "@/lib/cms-store";
import { getSiteUrl } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const content = await getPublishedContent();
  const lastModified = new Date(content.updatedAt || Date.now());

  const staticRoutes = [
    "",
    "/menu",
    "/locations",
    "/catering",
    "/our-story",
    "/hiring",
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
