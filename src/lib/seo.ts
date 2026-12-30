export interface OpeningHoursSpecification {
  "@type": "OpeningHoursSpecification";
  dayOfWeek: string[];
  opens: string;
  closes: string;
}

export const DEFAULT_OG_IMAGE = {
  url: "/assets/og-share.jpg",
  width: 1200,
  height: 630,
  alt: "Emperor Dumpling — Housemade Dumplings & Chinese Food in Manhattan, NYC",
};

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.nydumpling.com"
  ).replace(/\/+$/, "");
}

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const normalizedPath = pathOrUrl.startsWith("/")
    ? pathOrUrl
    : `/${pathOrUrl}`;
  return `${getSiteUrl()}${normalizedPath}`;
}

export function normalizeSeoTitle(rawTitle: string): string {
  return rawTitle
    .trim()
    .replace(/(?:\s*\|\s*Emperor Dumpling){2,}$/i, " | Emperor Dumpling");
}

export function buildAbsoluteTitle(rawTitle: string): { absolute: string } {
  return { absolute: normalizeSeoTitle(rawTitle) };
}

export function getOpeningHoursSpecification(
  slug: string
): OpeningHoursSpecification[] {
  switch (slug) {
    case "herald-square":
      return [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
          opens: "10:30",
          closes: "21:30",
        },
      ];
    case "times-square":
      return [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
          opens: "10:00",
          closes: "00:00",
        },
      ];
    case "chelsea":
      return [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ],
          opens: "10:30",
          closes: "21:00",
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Sunday"],
          opens: "10:30",
          closes: "20:30",
        },
      ];
    case "midtown-east":
      return [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "11:00",
          closes: "21:00",
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Saturday", "Sunday"],
          opens: "11:00",
          closes: "20:30",
        },
      ];
    case "upper-east-side":
      return [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "10:30",
          closes: "21:00",
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Saturday", "Sunday"],
          opens: "11:00",
          closes: "20:30",
        },
      ];
    default:
      return [];
  }
}
