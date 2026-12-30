import type {
  LocationData,
  MenuItem,
  PromotionItem,
  SiteContent,
} from "./types";

export function formatPrice(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "See Store Menu";
  }
  return `$${amount.toFixed(2)}`;
}

export function getNycDateString(date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(date); // YYYY-MM-DD
}

export function getActivePromotions(
  promotions: PromotionItem[],
  locationSlug?: string
): PromotionItem[] {
  const today = getNycDateString();
  return promotions.filter((promo) => {
    if (!promo.active) return false;
    if (promo.startDate && today < promo.startDate) return false;
    if (promo.endDate && today > promo.endDate) return false;
    if (
      locationSlug &&
      promo.locationSlug !== "all" &&
      promo.locationSlug !== locationSlug
    ) {
      return false;
    }
    return true;
  });
}

export function getItemPriceForLocation(
  item: MenuItem,
  locationSlug: string
): number | null {
  if (locationSlug in item.locationPrices) {
    return item.locationPrices[locationSlug];
  }
  return item.basePrice;
}

export function isItemAvailableAtLocation(
  item: MenuItem,
  locationSlug: string
): boolean {
  if (!item.visible) return false;
  if (!item.availableAtLocations || item.availableAtLocations.length === 0) {
    return true;
  }
  return item.availableAtLocations.includes(locationSlug);
}

export function getFullAddress(loc: LocationData): string {
  return loc.zipCode
    ? `${loc.address}, ${loc.cityState} ${loc.zipCode}`
    : `${loc.address}, ${loc.cityState}`;
}

export function toTelHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  const e164 = digits.length === 10 ? `+1${digits}` : `+${digits}`;
  return `tel:${e164}`;
}

export function haversineMiles(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 3958.8; // Earth radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export interface ReadinessItem {
  id: string;
  section: string;
  label: string;
  completed: boolean;
}

export function computeReadinessChecklist(
  content: SiteContent
): ReadinessItem[] {
  const items: ReadinessItem[] = [
    {
      id: "logo",
      section: "Brand & Media",
      label: "Upload official Emperor Dumpling logo",
      completed: Boolean(content.settings.logoUrl.trim()),
    },
    {
      id: "hero-photo",
      section: "Brand & Media",
      label: "Upload hero food photography",
      completed: Boolean(content.homepage.heroImageUrl.trim()),
    },
    {
      id: "general-email",
      section: "Brand & Media",
      label: "Set general contact email address",
      completed: Boolean(content.settings.generalEmail.trim()),
    },
    {
      id: "menu-prices",
      section: "Menu",
      label: "Confirm individual dish prices & descriptions in Admin CMS",
      completed:
        content.menuItems.filter(
          (i) =>
            i.categoryId !== "cat-lunch-box" &&
            i.visible &&
            i.basePrice !== null
        ).length > 0,
    },
    {
      id: "addons-confirm",
      section: "Menu",
      label: "Confirm add-on pricing",
      completed: content.addons.every((a) => a.confirmed),
    },
    {
      id: "social-links",
      section: "Social",
      label: "Add Instagram, TikTok, and RedNote URLs",
      completed: Boolean(
        content.social.instagramUrl.trim() ||
          content.social.tiktokUrl.trim() ||
          content.social.rednoteUrl.trim()
      ),
    },
  ];

  for (const loc of content.locations) {
    items.push({
      id: `loc-${loc.slug}-details`,
      section: `Location: ${loc.name}`,
      label: `${loc.name}: confirm hours, phone, and email`,
      completed: Boolean(
        loc.hours.trim() && loc.phone.trim() && loc.email.trim()
      ),
    });
    items.push({
      id: `loc-${loc.slug}-photo`,
      section: `Location: ${loc.name}`,
      label: `${loc.name}: upload storefront photograph`,
      completed: Boolean(loc.storePhotoUrl.trim()),
    });
    items.push({
      id: `loc-${loc.slug}-pricing`,
      section: `Location: ${loc.name}`,
      label: `${loc.name}: confirm Lunch Box & Lunch Special pricing`,
      completed: loc.lunchBoxPricing.confirmed && loc.lunchSpecial.confirmed,
    });
  }

  return items;
}
