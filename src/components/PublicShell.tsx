import React from "react";
import type { SiteContent } from "@/lib/types";
import { SiteProvider } from "./SiteContext";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { OrderOnlineModal } from "./OrderOnlineModal";

export function PublicShell({
  content,
  isDraftPreview = false,
  overlayHeroHeader = false,
  children,
}: {
  content: SiteContent;
  isDraftPreview?: boolean;
  overlayHeroHeader?: boolean;
  children: React.ReactNode;
}) {
  return (
    <SiteProvider locations={content.locations} isDraftPreview={isDraftPreview}>
      <div className="relative flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-[#8B1E1E] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Header settings={content.settings} overlayHero={overlayHeroHeader} />
        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <Footer content={content} isDraftPreview={isDraftPreview} />
        <OrderOnlineModal />
      </div>
    </SiteProvider>
  );
}
