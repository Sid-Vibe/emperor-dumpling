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
        <Header settings={content.settings} overlayHero={overlayHeroHeader} />
        <main className="flex-1">{children}</main>
        <Footer content={content} isDraftPreview={isDraftPreview} />
        <OrderOnlineModal />
      </div>
    </SiteProvider>
  );
}
