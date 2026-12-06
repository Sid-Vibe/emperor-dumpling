"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, ShoppingBag, X } from "lucide-react";
import { useSite } from "./SiteContext";
import type { SiteSettings } from "@/lib/types";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/locations", label: "Locations" },
  { href: "/catering", label: "Catering & Events" },
  { href: "/our-story", label: "Our Story" },
  { href: "/hiring", label: "We're Hiring" },
  { href: "/contact", label: "Contact" },
];

export function Header({
  settings,
  overlayHero = false,
}: {
  settings: SiteSettings;
  overlayHero?: boolean;
}) {
  const pathname = usePathname();
  const { openOrderModal, isDraftPreview } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);

  const previewSuffix = isDraftPreview ? "?preview=draft" : "";

  return (
    <>
      {isDraftPreview && (
        <div className="border-b border-[#B88E44]/40 bg-[#171311] px-4 py-2 text-center text-xs text-[#FAF7F2]">
          <span className="font-semibold uppercase tracking-wider text-[#D4AF6A]">
            Draft Preview Mode
          </span>
          <span className="mx-2 text-[#78716C]">|</span>
          <span>
            You are viewing unpublished CMS edits.{" "}
            <Link href="/admin" className="underline hover:text-[#D4AF6A]">
              Return to Admin Dashboard
            </Link>
          </span>
        </div>
      )}

      <header
        className={
          overlayHero
            ? "absolute inset-x-0 top-0 z-40 pt-5 sm:pt-7"
            : "sticky top-0 z-40 border-b border-[#E4DBCD] bg-white/95 backdrop-blur-md"
        }
      >
        <div
          className={`editorial-container flex items-center justify-between gap-4 ${
            overlayHero ? "" : "h-20"
          }`}
        >
          {/* Left: Prominent Brand Seal + Wordmark */}
          <Link
            href={`/${previewSuffix}`}
            className="focus-ring flex items-center gap-3"
          >
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.logoAlt || settings.brandName}
                className={`${
                  overlayHero ? "h-14 w-14 sm:h-16 sm:w-16" : "h-12 w-12"
                } shrink-0 rounded-full object-contain shadow-md`}
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#9E1B1B] text-white shadow-md">
                <span className="font-serif-display text-lg font-bold">ED</span>
              </div>
            )}
            <div className={overlayHero ? "drop-shadow-md" : ""}>
              <span
                className={`block text-lg font-bold tracking-tight sm:text-2xl ${
                  overlayHero ? "text-white" : "text-[#1C1917]"
                }`}
              >
                {settings.brandName}
              </span>
              <span
                className={`block text-[10px] font-semibold uppercase tracking-[0.2em] ${
                  overlayHero ? "text-[#F5E6C8]" : "text-[#9E1B1B]"
                }`}
              >
                Housemade Dumplings · NYC
              </span>
            </div>
          </Link>

          {/* Right: Floating White Nav Pill on Hero OR Clean Bar on Inner Pages */}
          <div
            className={
              overlayHero
                ? "hidden items-center gap-5 rounded-xl bg-white px-5 py-2.5 shadow-xl lg:flex"
                : "hidden items-center gap-6 lg:flex"
            }
          >
            <nav
              aria-label="Primary Navigation"
              className="flex items-center gap-6"
            >
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={`${item.href}${previewSuffix}`}
                    className={`focus-ring text-sm font-medium transition ${
                      active
                        ? "font-semibold text-[#A31B1B]"
                        : "text-[#1C1917] hover:text-[#A31B1B]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => openOrderModal()}
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-[#A31B1B] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#821313]"
            >
              Order Online
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => openOrderModal()}
              className="focus-ring hidden items-center gap-1.5 rounded-lg bg-[#A31B1B] px-4 py-2.5 text-xs font-semibold text-white shadow-sm sm:inline-flex"
            >
              Order Online
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4DBCD] bg-white text-[#1C1917] shadow-sm"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="mx-5 mt-3 rounded-xl border border-[#E4DBCD] bg-white px-5 py-4 shadow-xl lg:hidden"
          >
            <div className="flex flex-col space-y-1">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={`${item.href}${previewSuffix}`}
                    onClick={() => setMobileOpen(false)}
                    className={`border-b border-[#EFE8DC] py-3 text-sm font-medium ${
                      active ? "font-semibold text-[#A31B1B]" : "text-[#1C1917]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openOrderModal();
                }}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#A31B1B] px-5 py-3 text-sm font-semibold text-white"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Order Online
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Non-obstructive mobile ordering bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E4DBCD] bg-white/95 px-4 py-2.5 backdrop-blur-md sm:hidden">
        <button
          type="button"
          onClick={() => openOrderModal()}
          className="focus-ring flex w-full items-center justify-center gap-2 rounded-lg bg-[#A31B1B] py-3 text-sm font-semibold text-white shadow-sm"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          Order Online · Choose Store
        </button>
      </div>
    </>
  );
}
