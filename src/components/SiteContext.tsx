"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { LocationData } from "@/lib/types";

interface SiteContextValue {
  locations: LocationData[];
  selectedLocationSlug: string;
  setSelectedLocationSlug: (slug: string) => void;
  selectedLocation: LocationData;
  isOrderModalOpen: boolean;
  openOrderModal: (preselectSlug?: string) => void;
  closeOrderModal: () => void;
  isDraftPreview: boolean;
}

const SiteContext = createContext<SiteContextValue | null>(null);

const STORAGE_KEY = "ed_selected_location";

export function SiteProvider({
  locations,
  isDraftPreview = false,
  children,
}: {
  locations: LocationData[];
  isDraftPreview?: boolean;
  children: React.ReactNode;
}) {
  const [selectedLocationSlug, setSelectedSlugState] = useState<string>(
    locations[0]?.slug || "times-square"
  );
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && locations.some((l) => l.slug === saved)) {
        setSelectedSlugState(saved);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [locations]);

  const setSelectedLocationSlug = useCallback((slug: string) => {
    setSelectedSlugState(slug);
    try {
      window.localStorage.setItem(STORAGE_KEY, slug);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const openOrderModal = useCallback(
    (preselectSlug?: string) => {
      if (preselectSlug && locations.some((l) => l.slug === preselectSlug)) {
        setSelectedLocationSlug(preselectSlug);
      }
      setIsOrderModalOpen(true);
    },
    [locations, setSelectedLocationSlug]
  );

  const closeOrderModal = useCallback(() => {
    setIsOrderModalOpen(false);
  }, []);

  const selectedLocation = useMemo(
    () =>
      locations.find((l) => l.slug === selectedLocationSlug) || locations[0],
    [locations, selectedLocationSlug]
  );

  const value = useMemo(
    () => ({
      locations,
      selectedLocationSlug,
      setSelectedLocationSlug,
      selectedLocation,
      isOrderModalOpen,
      openOrderModal,
      closeOrderModal,
      isDraftPreview,
    }),
    [
      locations,
      selectedLocationSlug,
      setSelectedLocationSlug,
      selectedLocation,
      isOrderModalOpen,
      openOrderModal,
      closeOrderModal,
      isDraftPreview,
    ]
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error("useSite must be used inside SiteProvider");
  }
  return ctx;
}
