export interface LunchBoxTiers {
  classic: number;
  deluxe: number;
  ultimate: number;
  confirmed: boolean;
}

export interface LunchSpecialOffer {
  enabled: boolean;
  title: string;
  price: number;
  description: string;
  confirmed: boolean;
}

export interface LocationData {
  id: string;
  slug: string;
  name: string;
  neighborhoodTag: string;
  address: string;
  cityState: string;
  zipCode: string; // Optional until confirmed
  phone: string; // Editable placeholder when empty
  email: string; // Primary notification email
  secondaryEmail?: string; // Optional 2nd catering notification email
  hours: string; // Editable placeholder when empty
  holidayHours: string;
  orderingUrl: string;
  cateringUrl: string;
  mapsDirectionsUrl: string;
  googleReviewUrl?: string;
  // Approximate street coordinates used strictly for opt-in client-side nearest-location distance sorting
  coordinates: {
    lat: number;
    lng: number;
  };
  storePhotoUrl: string;
  storePhotoAlt: string;
  services: string[];
  nearbyLandmarks: string[]; // Only verified landmarks added by owner
  cateringNote: string;
  introParagraph?: string;
  lunchBoxPricing: LunchBoxTiers;
  lunchSpecial: LunchSpecialOffer;
  seoTitle: string;
  seoDescription: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  visible: boolean;
  sortOrder: number;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  basePrice: number | null;
  priceDisplay?: string;
  // Optional location-specific price overrides keyed by location slug
  locationPrices: Record<string, number | null>;
  // Empty array means available at all locations; otherwise restricted to listed slugs
  availableAtLocations: string[];
  tags: string[]; // e.g. "Housemade", "Spicy", "Vegetarian"
  isPlaceholder?: boolean;
  visible: boolean;
  sortOrder: number;
}

export interface MenuAddon {
  id: string;
  name: string;
  price: number;
  confirmed: boolean;
  visible: boolean;
}

export interface PromotionItem {
  id: string;
  title: string;
  subtitle: string;
  categoryLabel: string; // e.g., "Holiday Special", "Lunch Promotion", "Limited-Time Box"
  badgeText: string;
  imageUrl: string;
  imageAlt: string;
  priceHighlight: string;
  ctaLabel: string;
  ctaUrl: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD (auto-expires after this date in NYC time)
  locationSlug: string; // "all" or specific location slug
  active: boolean;
}

export interface VerifiedReview {
  id: string;
  authorName: string;
  locationName: string;
  quote: string;
  sourceLabel: string; // e.g., "Verified Guest" or "Google Review"
  dateLabel: string;
}

export interface SocialChannels {
  instagramUrl: string;
  instagramHandle: string;
  tiktokUrl: string;
  tiktokHandle: string;
  rednoteUrl: string;
  rednoteHandle: string;
  sectionTitle: string;
  sectionSubtitle: string;
}

export interface CateringTrayOption {
  label: string;
  priceDelta: number;
}

export interface CateringMenuItem {
  id: string;
  category: string;
  name: string;
  zhName?: string;
  description: string;
  imageUrl: string;
  basePrice: number;
  options: CateringTrayOption[];
  visible: boolean;
  sortOrder: number;
}

export interface PrivateEventPackage {
  id: string;
  name: string;
  description: string;
  price: number;
  isDeposit: boolean;
}

export interface CateringOrderConfig {
  enabled: boolean;
  leadTimeHours: number;
  pickupLeadTimeHours?: number;
  minOrderAmount: number;
  deliveryMinOrder: number;
  deliveryFeeType?: "percent" | "flat";
  deliveryFeePercent?: number;
  deliveryFee: number;
  deliveryRadiusMiles?: number;
  taxRatePercent: number;
  enableTipping?: boolean;
  notificationEmail1?: string;
  notificationEmail2: string;
  cancellationPolicy: string;
  privateEventPackages?: PrivateEventPackage[];
}

export interface CateringSettings {
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroImageAlt: string;
  externalCateringUrl: string;
  externalCateringLabel: string;
  corporateNote: string;
  eventTypes: Array<{
    title: string;
    description: string;
  }>;
  packageNote: string;
  orderConfig?: CateringOrderConfig;
  cateringMenu?: CateringMenuItem[];
  seoTitle: string;
  seoDescription: string;
}

export interface CateringOrderLineItem {
  itemId: string;
  name: string;
  optionLabel: string;
  unitPrice: number;
  quantity: number;
  specialRequest?: string;
  lineTotal: number;
}

export type CateringOrderStatus =
  | "pending_payment"
  | "paid"
  | "accepted"
  | "completed"
  | "partially_refunded"
  | "refunded"
  | "cancelled"
  | "failed";

export interface CateringOrder {
  id: string;
  createdAt: string;
  updatedAt: string;
  orderCategory?: "catering" | "private_event";
  locationSlug: string;
  locationName: string;
  serviceType: "pickup" | "delivery" | "private_event";
  scheduledFor: string;
  deliveryAddress?: string;
  deliveryInstructions?: string;
  deliveryDistanceMiles?: number;
  customerName: string;
  companyName?: string;
  customerEmail: string;
  customerPhone: string;
  items: CateringOrderLineItem[];
  subtotal: number;
  taxAmount: number;
  deliveryFee: number;
  tipAmount: number;
  totalAmount: number;
  refundedAmount?: number;
  status: CateringOrderStatus;
  stripeAccountKey: string;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  stripeReceiptUrl?: string;
  notificationsSent: boolean;
  notificationLog?: string;
}

export interface HomepageContent {
  heroHeadline: string;
  heroSubheadline: string;
  heroImageUrl: string;
  heroImageAlt: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  categoriesHeading: string;
  categoriesSubheading: string;
  housemadeEyebrow: string;
  housemadeHeading: string;
  housemadeBody: string;
  housemadePillars: Array<{
    title: string;
    description: string;
  }>;
  housemadeImageUrl: string;
  housemadeImageAlt: string;
  lunchHeading: string;
  lunchSubheading: string;
  lunchImageUrl: string;
  lunchImageAlt: string;
  locationsHeading: string;
  locationsSubheading: string;
  cateringHeading: string;
  cateringSubheading: string;
  cateringImageUrl: string;
  cateringImageAlt: string;
}

export interface StoryPageContent {
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  introParagraph: string;
  sections: Array<{
    title: string;
    body: string;
  }>;
  seoTitle: string;
  seoDescription: string;
}

export interface RewardsPageContent {
  enabled: boolean;
  heroTitle: string;
  heroSubtitle: string;
  statusNote: string;
  benefits: Array<{
    title: string;
    description: string;
  }>;
  ctaLabel: string;
  ctaUrl: string;
  seoTitle: string;
  seoDescription: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  primaryDomain: string;
  secondaryDomain: string;
  logoUrl: string;
  logoAlt: string;
  generalEmail: string;
  footerSummary: string;
  copyrightText: string;
  privacyPolicyUpdated: string;
  privacyPolicyContent: string;
  googleAnalyticsId?: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
}

export interface SiteContent {
  version: number;
  updatedAt: string;
  settings: SiteSettings;
  homepage: HomepageContent;
  story: StoryPageContent;
  rewards: RewardsPageContent;
  catering: CateringSettings;
  social: SocialChannels;
  reviews: {
    enabled: boolean;
    heading: string;
    subheading: string;
    items: VerifiedReview[];
  };
  categories: MenuCategory[];
  menuItems: MenuItem[];
  addons: MenuAddon[];
  promotions: PromotionItem[];
  locations: LocationData[];
}

export interface RevisionSnapshot {
  id: string;
  createdAt: string;
  note: string;
  content: SiteContent;
}

export interface CateringInquiry {
  id: string;
  createdAt: string;
  customerName: string;
  companyName: string;
  email: string;
  phone: string;
  eventDateTime: string;
  guestCount: string;
  serviceType?: string;
  preferredLocationSlug: string;
  preferredLocationName: string;
  notes: string;
  emailDispatched: boolean;
  emailStatusNote: string;
}

export interface PrivateEventInquiry {
  id: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  eventDateTime: string;
  guestCount: string;
  occasion: string;
  notes: string;
  emailDispatched: boolean;
  emailStatusNote: string;
}

export interface HiringApplication {
  id: string;
  createdAt: string;
  fullName: string;
  phone: string;
  email: string;
  position: string;
  preferredLocationSlug: string;
  preferredLocationName: string;
  availability: string;
  experience: string;
  resumeFilename?: string;
  resumeUrl?: string;
  emailDispatched: boolean;
  emailStatusNote: string;
}

export interface ContactInquiry {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  preferredLocationSlug: string;
  preferredLocationName: string;
  subject: string;
  message: string;
  emailDispatched: boolean;
  emailStatusNote: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  created: string;
  lastOrderedOn: string;
  followingEmail: boolean;
  followingSms: boolean;
  pointsRemaining: number;
}
