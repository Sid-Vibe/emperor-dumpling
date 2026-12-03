import type { Metadata } from "next";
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
    "Discover Housemade Dumplings, soup noodles, rice bowls, and customizable lunch boxes across five Manhattan NYC locations.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Emperor Dumpling",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
      </body>
    </html>
  );
}
