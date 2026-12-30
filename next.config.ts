import path from "node:path";
import type { NextConfig } from "next";

const permanent301 = (rules: Array<[string, string]>) =>
  rules.map(([source, destination]) => ({
    source,
    destination,
    statusCode: 301,
  }));

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
  async redirects() {
    return permanent301([
      // Verified Google-indexed Owner.com /menu/... paths
      ["/menu/catering", "/catering"],
      ["/menu/catering/:path*", "/catering"],
      ["/menu/8th-ave", "/menu?location=times-square"],
      ["/menu/times-square", "/menu?location=times-square"],
      ["/menu/688-8th-ave", "/menu?location=times-square"],
      ["/menu/6th-ave", "/menu?location=herald-square"],
      ["/menu/herald-square", "/menu?location=herald-square"],
      ["/menu/820-6th-ave", "/menu?location=herald-square"],
      ["/menu/818-6th-ave", "/menu?location=herald-square"],
      ["/menu/7th-ave", "/menu?location=chelsea"],
      ["/menu/chelsea", "/menu?location=chelsea"],
      ["/menu/293-7th-ave", "/menu?location=chelsea"],
      ["/menu/3rd-ave", "/menu?location=midtown-east"],
      ["/menu/midtown-east", "/menu?location=midtown-east"],
      ["/menu/685-3rd-ave", "/menu?location=midtown-east"],
      ["/menu/madison", "/menu?location=upper-east-side"],
      ["/menu/madison-ave", "/menu?location=upper-east-side"],
      ["/menu/upper-east-side", "/menu?location=upper-east-side"],
      ["/menu/museum-mile", "/menu?location=upper-east-side"],
      ["/menu/1396-madison-ave", "/menu?location=upper-east-side"],
      ["/menu/:path+", "/menu"],

      // Verified Google-indexed Owner.com /page/... paths
      ["/page/locations", "/locations"],
      ["/page/locations/:path*", "/locations"],
      ["/page/catering", "/catering"],
      ["/page/catering/:path*", "/catering"],
      ["/page/private-events", "/catering"],
      ["/page/events", "/catering"],
      ["/page/menu", "/menu"],
      ["/page/menu/:path*", "/menu"],
      ["/page/story", "/our-story"],
      ["/page/about", "/our-story"],
      ["/page/our-story", "/our-story"],
      ["/page/contact", "/contact"],
      ["/page/contact-us", "/contact"],
      ["/page/hiring", "/hiring"],
      ["/page/careers", "/hiring"],
      ["/page/jobs", "/hiring"],
      ["/page/privacy", "/privacy-policy"],
      ["/page/privacy-policy", "/privacy-policy"],
      ["/page/:path+", "/"],

      // Legacy location path aliases (preserving the 5 canonical /locations/<slug> pages)
      ["/locations/8th-ave", "/locations/times-square"],
      ["/locations/688-8th-ave", "/locations/times-square"],
      ["/location/8th-ave", "/locations/times-square"],
      ["/8th-ave", "/locations/times-square"],
      ["/locations/6th-ave", "/locations/herald-square"],
      ["/locations/820-6th-ave", "/locations/herald-square"],
      ["/locations/818-6th-ave", "/locations/herald-square"],
      ["/location/6th-ave", "/locations/herald-square"],
      ["/6th-ave", "/locations/herald-square"],
      ["/locations/7th-ave", "/locations/chelsea"],
      ["/locations/293-7th-ave", "/locations/chelsea"],
      ["/location/7th-ave", "/locations/chelsea"],
      ["/7th-ave", "/locations/chelsea"],
      ["/locations/3rd-ave", "/locations/midtown-east"],
      ["/locations/685-3rd-ave", "/locations/midtown-east"],
      ["/location/3rd-ave", "/locations/midtown-east"],
      ["/3rd-ave", "/locations/midtown-east"],
      ["/locations/madison", "/locations/upper-east-side"],
      ["/locations/madison-ave", "/locations/upper-east-side"],
      ["/locations/museum-mile", "/locations/upper-east-side"],
      ["/locations/1396-madison-ave", "/locations/upper-east-side"],
      ["/location/madison", "/locations/upper-east-side"],
      ["/madison", "/locations/upper-east-side"],
      ["/madison-ave", "/locations/upper-east-side"],
      ["/location", "/locations"],
      ["/location/:path*", "/locations"],
      ["/stores", "/locations"],
      ["/stores/:path*", "/locations"],
      ["/hours", "/locations"],

      // Legacy top-level pages
      ["/story", "/our-story"],
      ["/about", "/our-story"],
      ["/about-us", "/our-story"],
      ["/order", "/menu"],
      ["/order-online", "/menu"],
      ["/online-ordering", "/menu"],
      ["/order/:path*", "/menu"],
      ["/private-events", "/catering"],
      ["/private-dining", "/catering"],
      ["/events", "/catering"],
      ["/catering-menu", "/catering"],
      ["/catering-inquiry", "/catering"],
      ["/careers", "/hiring"],
      ["/jobs", "/hiring"],
      ["/apply", "/hiring"],
      ["/work-with-us", "/hiring"],
      ["/contact-us", "/contact"],
      ["/support", "/contact"],

      // Dec 21, 2026 technical SEO brief — exact old WordPress URLs (no wildcards for unrelated 404s)
      ["/special-menu", "/menu"],
      ["/food/dumplings", "/menu"],
      ["/food/noodles", "/menu"],
      ["/food/chinese-food", "/menu"],
      ["/food/asian-food", "/menu"],
      ["/food/lunch", "/menu"],
      [
        "/wp-content/uploads/2023/04/0829_10335_TV-menu_FOR-VIEW-ONLY.pdf",
        "/menu",
      ],
      [
        "/wp-content/uploads/2023/04/0404__111171_Emperor-Dumpling_TV-Menu_fx.pdf",
        "/menu",
      ],
      ["/tags/dumpling", "/menu"],
      ["/tags/dumplings", "/menu"],
      ["/tags/dim-sum", "/menu"],
      ["/booking", "/catering"],
      ["/restaurant-grid", "/locations"],

      ["/privacy", "/privacy-policy"],
      ["/terms", "/privacy-policy"],
      ["/accessibility", "/privacy-policy"],
      ["/gift-cards", "/locations"],
      ["/giftcards", "/locations"],
      ["/loyalty", "/locations"],
      ["/reviews", "/locations"],
    ]);
  },
  async headers() {
    return [
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source:
          "/:file(favicon\\.ico|favicon-.*\\.png|apple-touch-icon\\.png|site\\.webmanifest|Emperor-Dumpling-Catering-Menu\\.pdf|llms\\.txt)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
