import type { Metadata } from "next";
import Script from "next/script";
import { getPublishedContent } from "@/lib/cms-store";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://emperor-dumpling.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "Emperor Dumpling | Housemade Dumplings & Chinese Fast-Casual in Manhattan, NYC",
    template: "%s | Emperor Dumpling",
  },
  description:
    "Discover Housemade Dumplings, soup noodles, rice bowls, and customizable lunch boxes across five Manhattan NYC locations: Times Square, Herald Square, Chelsea, Midtown East, and Upper East Side.",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/favicon-192x192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Emperor Dumpling",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let gaId = process.env.NEXT_PUBLIC_GA_ID?.trim() || "";
  if (!gaId) {
    try {
      const content = await getPublishedContent();
      gaId = content.settings.googleAnalyticsId?.trim() || "";
    } catch {
      gaId = "";
    }
  }
  const validGaId = /^G-[A-Z0-9]+$/i.test(gaId) ? gaId : "";

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C1917] selection:bg-[#8B1E1E] selection:text-white">
        {children}
        {validGaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${validGaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${validGaId}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
