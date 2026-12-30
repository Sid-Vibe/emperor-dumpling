import type { MenuItem, SiteContent } from "./types";
import {
  DEFAULT_CATERING_ORDER_CONFIG,
  INITIAL_CATERING_MENU_ITEMS,
} from "./catering-catalog";

function photoItem(
  id: string,
  categoryId: string,
  name: string,
  imageUrl: string,
  sortOrder: number,
  basePrice: number | null = null,
  tags: string[] = [],
  description = "",
  priceDisplay = ""
): MenuItem {
  return {
    id,
    categoryId,
    name,
    description,
    imageUrl,
    imageAlt: `${name} — Emperor Dumpling`,
    basePrice,
    ...(priceDisplay ? { priceDisplay } : {}),
    locationPrices: {},
    availableAtLocations: [],
    tags,
    visible: true,
    sortOrder,
  };
}

export const INITIAL_SITE_CONTENT: SiteContent = {
  version: 13,
  updatedAt: "2026-12-30T00:00:00.000Z",
  settings: {
    brandName: "Emperor Dumpling",
    tagline: "Housemade Dumplings. Authentic Chinese Flavors.",
    primaryDomain: "emperor-dumpling.com",
    secondaryDomain: "nydumpling.com",
    logoUrl: "/assets/brand/logo.png",
    logoAlt: "Emperor Dumpling Official Seal Logo",
    generalEmail: "info@emperor-dumpling.com",
    footerSummary:
      "Chinese fast-casual dining centered on housemade dumplings, comforting soup noodles, rice bowls, and customizable lunch boxes across five Manhattan neighborhoods.",
    copyrightText: "© 2026 Emperor Dumpling. All rights reserved.",
    privacyPolicyUpdated: "December 2, 2026",
    privacyPolicyContent:
      "Emperor Dumpling respects your privacy. Online ordering is fulfilled directly through each location's designated ordering platform (Toast or FrontEats) when you choose to place an order. If you use the optional 'Find Nearest Location' feature, your browser requests location permission solely to calculate distance to our five Manhattan storefronts; coordinates are processed in your browser and are not stored on our servers. Information submitted through our Catering Inquiry form is used exclusively to respond to your catering request.",
    defaultSeoTitle:
      "Emperor Dumpling | Housemade Dumplings in Manhattan, NYC",
    defaultSeoDescription:
      "Housemade dumplings, soup noodles and rice bowls at 5 Manhattan locations: Times Square, Herald Square, Chelsea, Midtown East and Upper East Side.",
  },
  homepage: {
    heroHeadline: "Housemade Dumplings & Chinese Food in Manhattan, NYC",
    heroSubheadline:
      "Discover freshly prepared dumplings, comforting noodles and flavorful Chinese favorites across five Manhattan locations.",
    heroImageUrl: "/assets/spothopper/interior/interior-exterior1.jpg",
    heroImageAlt:
      "Emperor Dumpling Manhattan dining room with illuminated bamboo ceiling lights",
    heroPrimaryCta: "Order Online",
    heroSecondaryCta: "Explore Our Menu",
    categoriesHeading: "Signature Categories",
    categoriesSubheading:
      "Crafted for Manhattan lunch hours, weeknight takeout, dine-in comfort, and office catering.",
    housemadeEyebrow: "Our Housemade Difference",
    housemadeHeading: "Prepared in-house, served across Manhattan.",
    housemadeBody:
      "At Emperor Dumpling, our dumplings are made in-house with attention to authenticity, freshness, and consistency. Every order is designed to bring genuine Chinese flavors to New York City diners without compromising convenience or care.",
    housemadePillars: [
      {
        title: "Made In-House",
        description:
          "Our core commitment is preparing dumplings in-house rather than relying on generic outsourced shortcuts.",
      },
      {
        title: "Authentic Flavor",
        description:
          "A focused Chinese fast-casual menu featuring Housemade Dumplings, soup noodles, rice bowls, and classic entrées.",
      },
      {
        title: "Built for Manhattan",
        description:
          "Five accessible storefronts offering dine-in, quick takeout, online ordering, delivery, and group catering.",
      },
    ],
    housemadeImageUrl: "/assets/story/handmade-dumplings-craft.jpg",
    housemadeImageAlt:
      "Emperor Dumpling chef folding fresh housemade dumplings by hand",
    lunchHeading: "Lunch Specials & Build Your Own Lunch Box",
    lunchSubheading:
      "Served daily from 11:00 AM to 3:30 PM across all five Manhattan locations: customize a Classic, Deluxe, or Ultimate BYO Lunch Box, or enjoy our $13.99 Large Portion Lunch Special.",
    lunchImageUrl: "/assets/lunch/build-your-own-poster.jpg",
    lunchImageAlt: "Emperor Dumpling Build Your Own Lunch Box tiers and pricing",
    locationsHeading: "Find Your Nearest Emperor Dumpling",
    locationsSubheading:
      "Five Manhattan locations with direct ordering links, location-specific menus, and neighborhood convenience.",
    cateringHeading: "Manhattan Corporate & Event Catering",
    cateringSubheading:
      "Bring Housemade Dumplings and crowd-pleasing Chinese entrée trays to your next office lunch, team meeting, or private celebration.",
    cateringImageUrl: "/assets/spothopper/food_groups/catering-spread-11.jpg",
    cateringImageAlt:
      "Emperor Dumpling catering trays spread for Manhattan offices",
  },
  story: {
    heroTitle: "Crafted Around Housemade Dumplings",
    heroSubtitle:
      "From hand-pleated dumplings in Midtown West to five welcoming neighborhoods across Manhattan, discover the kitchen craft behind every plate.",
    heroImageUrl: "/assets/story/handmade-dumplings-craft.jpg",
    introParagraph:
      "Emperor Dumpling began with one obsession: folding genuine, thin-skinned dumplings by hand every day and serving them alongside comforting Chinese noodles and rice bowls in bright, modern Manhattan dining rooms.",
    sections: [
      {
        title: "Every Pleat Made In-House",
        body: "Unlike fast-casual kitchens that rely on factory-frozen shortcuts, our kitchen prepares our signature dumpling fillings—pork & chives, pork & bok choy, shrimp & mushroom, spiced beef, chicken, and fresh vegetables—in-house daily, steamed to order, seared crisp in cast pans, or simmered in rich broth.",
      },
      {
        title: "Crispy Golden Bottoms, Delicate Twists",
        body: "Our pan-fried dumplings are seared to a lacy golden-brown crisp on the bottom while keeping a tender, juicy fold on top—paired with house chili oil and aged vinegar for the classic New York City dumpling bite.",
      },
      {
        title: "Five Neighborhoods Across Manhattan",
        body: "From late nights on 8th Avenue in Times Square (plus our 2nd-floor private event dining room) to quick office lunches near Herald Square, Chelsea, Midtown East, and Upper East Side, every Emperor Dumpling location shares one commitment to warmth, speed, and flavor.",
      },
    ],
    seoTitle: "Our Story | Housemade Dumplings in NYC | Emperor Dumpling",
    seoDescription:
      "Discover how Emperor Dumpling hand-folds fresh housemade dumplings daily and serves authentic Chinese comfort food across five Manhattan dining rooms.",
  },
  rewards: {
    enabled: true,
    heroTitle: "Emperor Dumpling Rewards",
    heroSubtitle:
      "Earn points on direct online pickup and delivery orders across Manhattan.",
    statusNote:
      "Direct rewards are powered through our ordering portals. Select your preferred storefront when ordering online to sign in or earn points.",
    benefits: [
      {
        title: "Earn on Direct Orders",
        description:
          "Collect points when you order directly through our official online ordering portals.",
      },
      {
        title: "Seasonal Dumpling Offers",
        description:
          "Enjoy lunch specials, limited-time boxes, and neighborhood promotions.",
      },
      {
        title: "Manhattan Convenience",
        description:
          "Skip third-party app markups across Times Square, Herald Square, Chelsea, Midtown East, and Upper East Side.",
      },
    ],
    ctaLabel: "Order Online Today",
    ctaUrl: "/menu",
    seoTitle: "Rewards | Emperor Dumpling Manhattan NYC",
    seoDescription:
      "Explore Emperor Dumpling Rewards for guests ordering Housemade Dumplings across our five Manhattan locations.",
  },
  catering: {
    heroTitle: "Catering Built for New York Teams & Gatherings",
    heroSubtitle:
      "From Midtown boardrooms to Chelsea studio lunches and Upper East Side celebrations, feed groups effortlessly with Housemade Dumplings and hot Chinese entrée trays.",
    heroImageUrl: "/assets/spothopper/food_groups/catering-spread-11.jpg",
    heroImageAlt: "Emperor Dumpling corporate catering trays presentation",
    externalCateringUrl: "",
    externalCateringLabel: "Order Catering Online",
    corporateNote:
      "Submit your catering request below for tailored tray coordination with your nearest Manhattan storefront.",
    eventTypes: [
      {
        title: "Corporate Lunches",
        description:
          "Reliable, crowd-pleasing meals tailored for busy Manhattan offices and executive teams.",
      },
      {
        title: "Office Meetings",
        description:
          "Easy-to-serve formats designed for working lunches, client presentations, and team briefings.",
      },
      {
        title: "Private Events",
        description:
          "Warm, shareable Chinese classics and Housemade Dumplings for intimate New York gatherings.",
      },
      {
        title: "Group Gatherings",
        description:
          "Flexible options for university groups, studio crews, and neighborhood meetups.",
      },
      {
        title: "Holiday Celebrations",
        description:
          "Festive catering spreads for Lunar New Year, year-end office parties, and seasonal milestones.",
      },
    ],
    packageNote:
      "Tray catering is available from all five Manhattan locations. Private room bookings are hosted exclusively at 688 8th Avenue.",
    orderConfig: DEFAULT_CATERING_ORDER_CONFIG,
    cateringMenu: INITIAL_CATERING_MENU_ITEMS,
    seoTitle:
      "Chinese & Corporate Catering in NYC | Emperor Dumpling",
    seoDescription:
      "Order Chinese catering in Manhattan from Emperor Dumpling. Ideal for corporate lunches, office meetings, private events, and holiday celebrations across NYC.",
  },
  social: {
    instagramUrl:
      "https://www.instagram.com/emperor.dumpling?avpt=MXhqN2ptazl5eXMweA%3D%3D&utm_source=qr",
    instagramHandle: "@emperor.dumpling",
    tiktokUrl:
      "https://www.tiktok.com/@emperor.dumpling?_r=1&_t=ZP-9BtCfh5WABT",
    tiktokHandle: "@emperor.dumpling",
    rednoteUrl: "https://xhslink.cn/m/AQp4aissale",
    rednoteHandle: "Emperor Dumpling",
    sectionTitle: "Follow Emperor Dumpling",
    sectionSubtitle:
      "Seasonal specials, fresh dumpling batches, and daily Manhattan moments on Instagram, TikTok, and RedNote.",
  },
  reviews: {
    enabled: true,
    heading: "Guest Reviews",
    subheading: "Verified feedback from Manhattan diners.",
    items: [
      {
        id: "rev-rich-b",
        authorName: "Rich B.",
        locationName: "Times Square (8th Ave)",
        quote:
          "The House Pan Fried Rice Noodle was fantastic! Perfectly cooked with great wok hei and delicious flavors. Highly recommend!",
        sourceLabel: "Google Review",
        dateLabel: "Verified",
      },
      {
        id: "rev-wang-z",
        authorName: "wang z.",
        locationName: "Manhattan",
        quote:
          "The ingredients are fresh, and the owner is incredibly nice. Will definitely come back next time.",
        sourceLabel: "Google Review",
        dateLabel: "Verified",
      },
      {
        id: "rev-yewande-d",
        authorName: "Yewande D.",
        locationName: "Manhattan",
        quote:
          "Trying a smoothie from here. They have ice cream and bubble tea. I got the passion fruit smoothie which has a milky smooth taste. Its creamy and delicious.",
        sourceLabel: "Google Review",
        dateLabel: "Verified",
      },
    ],
  },
  categories: [
    {
      id: "cat-dumplings",
      name: "Housemade Dumplings",
      slug: "housemade-dumplings",
      description:
        "Prepared in-house in 6pcs or 8pcs orders. Pick one style: Steamed · Pan-Fried (+$1.00) · With Soup (+$3.00).",
      imageUrl: "/assets/spothopper/food_groups/dumpling-trio2.jpg",
      imageAlt: "Housemade Dumplings at Emperor Dumpling",
      visible: true,
      sortOrder: 1,
    },
    {
      id: "cat-soup-noodles",
      name: "Soup Noodles",
      slug: "soup-noodles",
      description:
        "Comforting wheat noodle, rice noodle, and Japanese-style ramen soups crafted daily.",
      imageUrl: "/assets/spothopper/food_groups/noodle-soups1.jpg",
      imageAlt: "Soup Noodles at Emperor Dumpling",
      visible: true,
      sortOrder: 2,
    },
    {
      id: "cat-rice-bowls",
      name: "Rice Bowls & Entrées",
      slug: "rice-bowls",
      description:
        "Signature over-rice entrées in Medium & Large portions. Change to Fried Rice (+$3.00) or Lo Mein (+$3.50); all served with 2 sauces.",
      imageUrl: "/assets/food/main-menu/general-tso-s-chicken.jpg",
      imageAlt: "Rice Bowls and Entrées at Emperor Dumpling",
      visible: true,
      sortOrder: 3,
    },
    {
      id: "cat-lunch-box",
      name: "Lunch Specials & BYO Box",
      slug: "build-your-own-lunch-box",
      description:
        "Served daily 11:00 AM – 3:30 PM: Build Your Own Lunch Box (Classic, Deluxe, Ultimate) & $13.99 Large Portion Lunch Special.",
      imageUrl: "/assets/lunch/byo-deluxe.jpg",
      imageAlt: "Build Your Own Lunch Box at Emperor Dumpling",
      visible: true,
      sortOrder: 4,
    },
    {
      id: "cat-appetizers",
      name: "Appetizers & Dim Sum",
      slug: "appetizers",
      description:
        "Steamed buns, dim sum classics, scallion pancakes, edamame, avocado salad, and crisp spring rolls.",
      imageUrl: "/assets/spothopper/food_groups/dim-sum-steamer-baskets1.jpg",
      imageAlt: "Appetizers and Dim Sum at Emperor Dumpling",
      visible: true,
      sortOrder: 5,
    },
    {
      id: "cat-beverages",
      name: "Cold Drinks & Tea Bar",
      slug: "beverages",
      description:
        "Regular beverage menu: Smoothies (22oz), Fruit Teas, Lemonades, Pure Leaf Iced Teas, and Bubble Tea Lattes in 16oz & 22oz.",
      imageUrl: "/assets/spothopper/drinks/specialty-drinks1.jpg",
      imageAlt: "Emperor Dumpling Specialty Cold Drinks and Boba Teas",
      visible: true,
      sortOrder: 6,
    },
    {
      id: "cat-pan-fried-noodles",
      name: "Pan-Fried Noodles",
      slug: "pan-fried-noodles",
      description:
        "Wok-seared Lo Mein and Rice Noodles with classic meats, seafood, Sin Chew curry, or vegetables.",
      imageUrl: "/assets/food/lo-mein-noodle/house-pan-fried-lo-mein.jpg",
      imageAlt: "House Pan Fried Lo Mein at Emperor Dumpling",
      visible: true,
      sortOrder: 7,
    },
    {
      id: "cat-fried-rice",
      name: "Fried Rice",
      slug: "fried-rice",
      description:
        "Wok-tossed fried rice plates crafted to order across seven house and protein varieties.",
      imageUrl: "/assets/food/fried-rice/house-fried-rice.jpg",
      imageAlt: "House Fried Rice at Emperor Dumpling",
      visible: true,
      sortOrder: 8,
    },
    {
      id: "cat-soups",
      name: "Soups",
      slug: "soups",
      description:
        "Traditional Egg Drop, Hot & Sour, and Miso soups served piping hot.",
      imageUrl: "/assets/food/soups/hot-sour-soup.jpg",
      imageAlt: "Hot and Sour Soup at Emperor Dumpling",
      visible: true,
      sortOrder: 9,
    },
    {
      id: "cat-desserts",
      name: "Desserts",
      slug: "desserts",
      description:
        "Sesame balls, pumpkin cake, coconut ripieno, mochi, cheesecake, tiramisu, and apple pie.",
      imageUrl: "/assets/food/dessert/sesame-ball.jpg",
      imageAlt: "Sesame Ball dessert at Emperor Dumpling",
      visible: true,
      sortOrder: 10,
    },
  ],
  menuItems: [
    // Build Your Own Lunch Box & Lunch Special (daily 11am - 3:30pm)
    {
      id: "item-classic-lunch-box",
      categoryId: "cat-lunch-box",
      name: "Classic Lunch Box (BYO)",
      description:
        "1 Entrée + Base (White Rice, Fried Rice, Lo-Mein, or French Fries). Served daily 11:00 AM – 3:30 PM.",
      imageUrl: "/assets/lunch/byo-classic.jpg",
      imageAlt: "Classic Build Your Own Lunch Box",
      basePrice: 12.5,
      locationPrices: {
        "times-square": 12.5,
        "herald-square": 10.99,
        chelsea: 11.99,
        "midtown-east": 11.99,
        "upper-east-side": 11.99,
      },
      availableAtLocations: [],
      tags: ["11:00 AM – 3:30 PM", "BYO Lunch Box"],
      visible: true,
      sortOrder: 1,
    },
    {
      id: "item-deluxe-lunch-box",
      categoryId: "cat-lunch-box",
      name: "Deluxe Lunch Box (BYO)",
      description:
        "2 Entrées + Base (White Rice, Fried Rice, Lo-Mein, or French Fries). Served daily 11:00 AM – 3:30 PM.",
      imageUrl: "/assets/lunch/byo-deluxe.jpg",
      imageAlt: "Deluxe Build Your Own Lunch Box",
      basePrice: 14.5,
      locationPrices: {
        "times-square": 14.5,
        "herald-square": 11.99,
        chelsea: 13.99,
        "midtown-east": 13.99,
        "upper-east-side": 13.99,
      },
      availableAtLocations: [],
      tags: ["11:00 AM – 3:30 PM", "BYO Lunch Box"],
      visible: true,
      sortOrder: 2,
    },
    {
      id: "item-ultimate-lunch-box",
      categoryId: "cat-lunch-box",
      name: "Ultimate Lunch Box (BYO)",
      description:
        "3 Entrées + Base (White Rice, Fried Rice, Lo-Mein, or French Fries). Served daily 11:00 AM – 3:30 PM.",
      imageUrl: "/assets/lunch/byo-ultimate.jpg",
      imageAlt: "Ultimate Build Your Own Lunch Box",
      basePrice: 16.5,
      locationPrices: {
        "times-square": 16.5,
        "herald-square": 13.99,
        chelsea: 15.99,
        "midtown-east": 15.99,
        "upper-east-side": 15.99,
      },
      availableAtLocations: [],
      tags: ["11:00 AM – 3:30 PM", "BYO Lunch Box"],
      visible: true,
      sortOrder: 3,
    },
    {
      id: "item-lunch-special",
      categoryId: "cat-lunch-box",
      name: "Large Portion Lunch Special",
      description:
        "Choice of 10 classic entrées over rice with a FREE Can of Soda or Spring Water (or Miso / Hot & Sour Soup +$2.50). Everyday 11:00 AM – 3:30 PM.",
      imageUrl: "/assets/food/lunch-special/general-tso-s-chicken.jpg",
      imageAlt: "Emperor Dumpling Large Portion Lunch Special",
      basePrice: 13.99,
      locationPrices: {
        "times-square": 13.99,
        "herald-square": 13.99,
        chelsea: 13.99,
        "midtown-east": 13.99,
        "upper-east-side": 13.99,
      },
      availableAtLocations: [],
      tags: ["$13.99 Special", "Free Drink"],
      visible: true,
      sortOrder: 4,
    },

    // Housemade Dumplings (7 — TV Menu #5: Steam, Pan Fried +$1, W. Soup +$3)
    photoItem(
      "item-house-dumpling",
      "cat-dumplings",
      "House Shrimp Pork Mushrooms Dumpling (6pcs / 8pcs)",
      "/assets/food/dumpling/house-shrimp-pork-mushrooms-dumpling.jpg",
      1,
      10.95,
      ["Housemade", "Steamed / Pan-Fried +$1 / Soup +$3"],
      "Our signature house dumpling featuring shrimp, pork, mushrooms, corn, and fresh vegetables.",
      "6pcs $10.95 · 8pcs $12.95"
    ),
    photoItem(
      "item-pork-chives-dumpling",
      "cat-dumplings",
      "Pork and Chives Dumpling (6pcs / 8pcs)",
      "/assets/food/dumpling/pork-and-chives.jpg",
      2,
      10.95,
      ["Housemade", "Steamed / Pan-Fried +$1 / Soup +$3"],
      "Juicy pork and fresh chives wrapped in a delicate handcrafted dumpling skin.",
      "6pcs $10.95 · 8pcs $11.95"
    ),
    photoItem(
      "item-pork-bok-choy-dumpling",
      "cat-dumplings",
      "Pork and Bok Choy Dumpling (6pcs / 8pcs)",
      "/assets/food/dumpling/pork-and-bok-choy.jpg",
      3,
      10.95,
      ["Housemade", "Steamed / Pan-Fried +$1 / Soup +$3"],
      "Savory pork and tender bok choy wrapped in our signature dumpling wrapper.",
      "6pcs $10.95 · 8pcs $11.95"
    ),
    photoItem(
      "item-chicken-dumpling",
      "cat-dumplings",
      "Chicken Dumpling (6pcs / 8pcs)",
      "/assets/food/dumpling/chicken-dumpling.jpg",
      4,
      10.95,
      ["Housemade", "Steamed / Pan-Fried +$1 / Soup +$3"],
      "Flavorful chicken, mushrooms, and fresh vegetables wrapped in a handcrafted dumpling.",
      "6pcs $10.95 · 8pcs $11.95"
    ),
    photoItem(
      "item-shrimp-dumpling",
      "cat-dumplings",
      "Shrimp Dumpling (6pcs / 8pcs)",
      "/assets/food/dumpling/shrimp-dumpling.jpg",
      5,
      11.95,
      ["Housemade", "Steamed / Pan-Fried +$1 / Soup +$3"],
      "Delicate handcrafted dumplings filled with juicy, seasoned shrimp.",
      "6pcs $11.95 · 8pcs $12.95"
    ),
    photoItem(
      "item-spiced-beef-dumpling",
      "cat-dumplings",
      "Spiced Beef Dumpling (6pcs / 8pcs)",
      "/assets/food/dumpling/spices-beef-dumpling.jpg",
      6,
      10.95,
      ["Housemade", "Spicy", "Pan-Fried +$1"],
      "Seasoned beef blended with vegetables and warm spices wrapped in a delicate dumpling skin.",
      "6pcs $10.95 · 8pcs $11.95"
    ),
    photoItem(
      "item-veg-dumpling",
      "cat-dumplings",
      "Vegetarian Dumpling (6pcs / 8pcs)",
      "/assets/food/dumpling/vegetarian-dumpling.jpg",
      7,
      10.95,
      ["Housemade", "Vegetarian"],
      "A wholesome mix of glass noodles, cabbage, mushrooms, and fresh vegetables.",
      "6pcs $10.95 · 8pcs $12.95"
    ),

    // Soup Noodles (5 — TV Menu #3)
    photoItem(
      "item-sn-taiwanese-beef",
      "cat-soup-noodles",
      "Taiwanese Beef Noodle or Rice Noodle",
      "/assets/food/soups-noodle/taiwanese-beef-noodle-or-rice-noodle.jpg",
      1,
      17.95,
      [],
      "Noodles or rice noodles served with tender braised beef shank, bok choy, pickled mustard greens, cilantro, and a rich beef soup."
    ),
    photoItem(
      "item-sn-hk-wonton",
      "cat-soup-noodles",
      "Hong Kong Wonton Noodle or Rice Noodle",
      "/assets/food/soups-noodle/hong-kong-wonton-noodle-or-rice-noodle.jpg",
      2,
      16.95,
      [],
      "Noodles or rice noodles served with pork and shrimp wontons, fresh vegetables, and a light, flavorful pork-based soup."
    ),
    photoItem(
      "item-sn-roast-duck",
      "cat-soup-noodles",
      "Roast Duck Noodle or Rice Noodle",
      "/assets/food/soups-noodle/roast-duck-noodle-or-rice-noodle.jpg",
      3,
      17.95,
      [],
      "Noodles or rice noodles topped with succulent roast duck, fresh vegetables, and a savory pork-based soup."
    ),
    photoItem(
      "item-sn-roast-pork",
      "cat-soup-noodles",
      "Roast Pork Noodle or Rice Noodle",
      "/assets/food/soups-noodle/roast-pork-noodle-or-rice-noodle.jpg",
      4,
      16.5,
      [],
      "Noodles or rice noodles topped with savory Cantonese-style roast pork, fresh bok choy, and a comforting pork-based soup."
    ),
    photoItem(
      "item-sn-japanese",
      "cat-soup-noodles",
      "Japanese Style Ramen Noodle",
      "/assets/food/soups-noodle/japanese-style-noodle.jpg",
      5,
      17.75,
      [],
      "Warm, comforting Japanese-style ramen noodle soup prepared with rich broth and toppings."
    ),

    // Rice Bowls & Entrées (Consolidated per Main TV Menu #1)
    photoItem(
      "item-ent-general-tso",
      "cat-rice-bowls",
      "General Tso’s Chicken",
      "/assets/food/main-menu/general-tso-s-chicken.jpg",
      1,
      17.95,
      ["Spicy"],
      "Crispy chicken tossed in a sweet, savory, and mildly spicy sauce with broccoli, served over steamed rice.",
      "$17.95 (M) · $22.95 (L)"
    ),
    photoItem(
      "item-rb-beef-broccoli",
      "cat-rice-bowls",
      "Beef Broccoli Over Rice",
      "/assets/food/main-menu/beef-broccoli-over-rice.jpg",
      2,
      17.95,
      [],
      "Tender sliced beef and fresh broccoli cooked in a savory brown sauce, served over steamed rice.",
      "$17.95 (M) · $22.95 (L)"
    ),
    photoItem(
      "item-rb-chicken-broccoli",
      "cat-rice-bowls",
      "Chicken Broccoli Over Rice",
      "/assets/food/main-menu/chicken-broccoli-over-rice.jpg",
      3,
      15.95,
      [],
      "Tender chicken and fresh broccoli cooked in a savory brown sauce, served over steamed rice.",
      "$15.95 (M) · $21.95 (L)"
    ),
    photoItem(
      "item-rb-shrimp-broccoli",
      "cat-rice-bowls",
      "Shrimp Broccoli Over Rice",
      "/assets/food/main-menu/shrimp-broccoli-over-rice.jpg",
      4,
      17.95,
      [],
      "Tender shrimp and fresh broccoli cooked in a savory brown sauce, served over steamed rice.",
      "$17.95 (M) · $22.95 (L)"
    ),
    photoItem(
      "item-rb-mongolian-beef",
      "cat-rice-bowls",
      "Mongolian Beef Over Rice",
      "/assets/food/main-menu/mongolian-beef-over-rice.jpg",
      5,
      17.95,
      ["Spicy"],
      "Tender sliced beef stir-fried with onions, red peppers, and scallions in a rich, spicy savory sauce, served over steamed rice.",
      "$17.95 (M) · $22.95 (L)"
    ),
    photoItem(
      "item-rb-pepper-steak",
      "cat-rice-bowls",
      "Green Pepper Steak Over Rice",
      "/assets/food/main-menu/green-pepper-steak-over-rice.jpg",
      6,
      17.95,
      [],
      "Tender beef stir-fried with green bell peppers and onions in a savory sauce, served over steamed rice.",
      "$17.95 (M) · $22.95 (L)"
    ),
    photoItem(
      "item-rb-baby-shrimp",
      "cat-rice-bowls",
      "Baby Shrimp w. Hot Pepper Peanuts Over Rice",
      "/assets/food/main-menu/baby-shrimp-w-hot-pepper-peanuts-over-rice.jpg",
      7,
      17.95,
      ["Spicy"],
      "Tender baby shrimp stir-fried with hot peppers and peanuts, served over steamed rice.",
      "$17.95 (M) · $22.95 (L)"
    ),
    photoItem(
      "item-ent-sesame-chicken",
      "cat-rice-bowls",
      "Sesame Chicken Over Rice",
      "/assets/food/main-menu/sesame-chicken-over-rice.jpg",
      8,
      16.95,
      [],
      "Crispy chicken coated in a sweet sesame glaze and topped with toasted sesame seeds, served over steamed rice.",
      "$16.95 (M) · $21.95 (L)"
    ),
    photoItem(
      "item-ent-orange-chicken",
      "cat-rice-bowls",
      "Orange Chicken Over Rice",
      "/assets/food/main-menu/orange-chicken.jpg",
      9,
      16.95,
      [],
      "Crispy chicken coated in a sweet and citrusy orange sauce, served over steamed rice.",
      "$16.95 (M) · $22.95 (L)"
    ),
    photoItem(
      "item-rb-roast-duck",
      "cat-rice-bowls",
      "Roast Duck Over Rice",
      "/assets/food/main-menu/roast-duck-over-rice.jpg",
      10,
      17.95,
      [],
      "Succulent roast duck served over steamed rice with fresh vegetables. Whole & half duck also available.",
      "$17.95 · Half $35.00 · Whole $65.00"
    ),
    photoItem(
      "item-rb-roast-pork",
      "cat-rice-bowls",
      "Roast Pork Over Rice",
      "/assets/food/main-menu/roast-pork-over-rice.jpg",
      11,
      16.95,
      [],
      "Savory Cantonese-style roast pork served over steamed rice with fresh vegetables."
    ),
    photoItem(
      "item-rb-chicken-teriyaki",
      "cat-rice-bowls",
      "Chicken Teriyaki Over Rice",
      "/assets/food/main-menu/chicken-teriyaki-over-rice.jpg",
      12,
      16.95,
      [],
      "Grilled chicken glazed with a sweet and savory teriyaki sauce, served over steamed rice."
    ),
    photoItem(
      "item-rb-salmon-teriyaki",
      "cat-rice-bowls",
      "Salmon Teriyaki Over Rice",
      "/assets/food/main-menu/salmon-teriyaki-over-rice.jpg",
      13,
      18.5,
      [],
      "Grilled salmon glazed with a sweet and savory teriyaki sauce, served over steamed rice."
    ),
    photoItem(
      "item-rb-curry-chicken",
      "cat-rice-bowls",
      "Curry Chicken Over Rice",
      "/assets/food/main-menu/curry-chicken-over-rice.jpg",
      14,
      14.95,
      [],
      "Chicken and fresh vegetables simmered in a fragrant curry sauce, served over steamed rice."
    ),
    photoItem(
      "item-rb-mala-chicken",
      "cat-rice-bowls",
      "Mala Spicy Chicken Over Rice",
      "/assets/food/main-menu/mala-spicy-chicken-over-rice.jpg",
      15,
      16.95,
      ["Spicy"],
      "Tender chicken stir-fried with dried chili peppers and Sichuan peppercorns, served over steamed rice."
    ),
    photoItem(
      "item-rb-mapo-tofu",
      "cat-rice-bowls",
      "Mapo Tofu w. Minced Beef Over Rice",
      "/assets/food/main-menu/mapo-tofu-w-minced-beef-over-rice.jpg",
      16,
      16.95,
      ["Spicy"],
      "Silky tofu and minced beef simmered in a bold, mildly spicy Sichuan-style sauce, served over steamed rice."
    ),
    photoItem(
      "item-rb-pork-ribs",
      "cat-rice-bowls",
      "Pork Ribs Over Rice",
      "/assets/food/main-menu/pork-ribs-over-rice.jpg",
      17,
      14.95,
      [],
      "Tender pork ribs cooked in a savory house sauce, served over steamed rice."
    ),
    photoItem(
      "item-ent-sweet-sour",
      "cat-rice-bowls",
      "Sweet & Sour Chicken *Over Rice",
      "/assets/food/main-menu/sweet-sour-chicken.jpg",
      18,
      16.95,
      [],
      "Crispy chicken tossed in a tangy sweet and sour sauce with pineapple chunks and bell peppers, served over rice."
    ),
    photoItem(
      "item-ent-mix-veggie-tofu",
      "cat-rice-bowls",
      "Mix Veggie w. Tofu",
      "/assets/food/main-menu/mix-veggie-w-tofu.jpg",
      19,
      14.95,
      ["Vegetarian"],
      "Wholesome medley of assorted fresh vegetables paired with soft tofu and steamed rice."
    ),
    photoItem(
      "item-ent-wings",
      "cat-rice-bowls",
      "Fried Chicken Wings *No Rice",
      "/assets/food/main-menu/fried-chicken-wings.jpg",
      20,
      8.95,
      [],
      "Crispy, golden-fried chicken wings served in 4pcs, 6pcs, or 8pcs orders.",
      "4pcs $8.95 · 6pcs $11.95 · 8pcs $14.50"
    ),
    photoItem(
      "item-rb-bok-choy-garlic",
      "cat-rice-bowls",
      "Stir-fried Bok Choy with Garlic *No Rice",
      "",
      21,
      13.5,
      ["Vegetarian"],
      "Crisp baby bok choy quickly wok-tossed with fresh sliced garlic."
    ),
    photoItem(
      "item-rb-broccoli-garlic",
      "cat-rice-bowls",
      "Stir-fried Broccoli with Garlic *No Rice",
      "",
      22,
      13.5,
      ["Vegetarian"],
      "Fresh green broccoli florets stir-fried with aromatic garlic sauce."
    ),
    photoItem(
      "item-rb-grilled-eel",
      "cat-rice-bowls",
      "Grilled Eel Over Rice",
      "/assets/food/main-menu/grilled-eel-over-rice.jpg",
      23,
      17.77,
      [],
      "Glazed grilled eel served over steamed rice."
    ),
    photoItem(
      "item-rb-pork-chop",
      "cat-rice-bowls",
      "Fried Pork Chop Over Rice",
      "/assets/food/main-menu/fried-pork-chop-over-rice.jpg",
      24,
      17.19,
      [],
      "Crispy fried pork chop served over steamed rice."
    ),

    // Appetizers & Dim Sum (TV Menu #5 & #3)
    photoItem(
      "item-ds-soup-pork-bun",
      "cat-appetizers",
      "Soup Pork Bun (4 Pieces)",
      "/assets/food/dim-sum/soup-pork-bun.jpg",
      1,
      10.5,
      ["Dim Sum"],
      "Delicate dumplings filled with seasoned pork and rich, flavorful soup."
    ),
    photoItem(
      "item-ds-crystal-shrimp",
      "cat-appetizers",
      "Crystal Shrimp Dumpling (Hak Kow 4pcs)",
      "/assets/food/dim-sum/crystal-shrimp-dumpling.jpg",
      2,
      8.95,
      ["Dim Sum"],
      "A Cantonese dim sum classic featuring a delicate, translucent wrapper filled with juicy, seasoned shrimp."
    ),
    photoItem(
      "item-ds-siu-mai",
      "cat-appetizers",
      "Steam Pork & Shrimp Siu Mai (4 Pieces)",
      "/assets/food/dim-sum/pork-shrimp-sul-mal-4-pieces.jpg",
      3,
      8.5,
      ["Dim Sum"],
      "Traditional open-faced steamed dumplings filled with a savory blend of pork and shrimp."
    ),
    photoItem(
      "item-ds-roast-pork-bun",
      "cat-appetizers",
      "Roast Pork Bun (2pcs)",
      "/assets/food/dim-sum/roast-pork-bun.jpg",
      4,
      8.75,
      ["Dim Sum"],
      "Soft, fluffy steamed buns filled with sweet and savory Cantonese-style roast pork."
    ),
    photoItem(
      "item-ds-bok-choy-bun",
      "cat-appetizers",
      "Bok Choy Pork Bun (2pcs)",
      "/assets/food/dim-sum/bok-choy-pork-bun.jpg",
      5,
      8.95,
      ["Dim Sum"],
      "Soft steamed buns filled with seasoned pork and tender bok choy."
    ),
    photoItem(
      "item-ds-scallion-pancake",
      "cat-appetizers",
      "Scallion Pancake",
      "/assets/food/dim-sum/scallion-pancake.jpg",
      6,
      8.75,
      ["Vegetarian"],
      "Flaky, pan-fried flatbread layered with fragrant scallions and savory flavors."
    ),
    photoItem(
      "item-ds-spring-roll",
      "cat-appetizers",
      "Spring Roll (3 Pieces)",
      "/assets/food/dim-sum/spring-roll.jpg",
      7,
      4.95,
      ["Vegetarian"],
      "Crispy golden rolls filled with a fresh mix of seasoned vegetables."
    ),
    photoItem(
      "item-ds-sticky-rice",
      "cat-appetizers",
      "Sticky Rice with Chicken (2pcs)",
      "/assets/food/dim-sum/sticky-rice-with-chicken.jpg",
      8,
      9.95,
      ["Dim Sum"],
      "Glutinous rice steamed with chicken, dried shrimp, and shiitake mushrooms, wrapped in lotus leaf."
    ),
    photoItem(
      "item-app-edamame",
      "cat-appetizers",
      "Edamame",
      "",
      9,
      7.95,
      ["Vegetarian"],
      "Steamed green edamame pods lightly seasoned with sea salt."
    ),
    photoItem(
      "item-app-avocado-salad",
      "cat-appetizers",
      "Avocado Salad",
      "",
      10,
      11.95,
      ["Vegetarian"],
      "Fresh avocado slices over crisp garden greens with house dressing."
    ),

    // Cold Drinks & Tea Bar (Regular Beverage Pricing from TV Menu #4)
    photoItem(
      "item-bev-tea-latte-brown-sugar",
      "cat-beverages",
      "Brown Sugar Tea Latte / Bubble Milk",
      "/assets/spothopper/drinks/specialty-drinks2.jpg",
      1,
      5.95,
      ["Tea Latte", "Crystal Bubbles"],
      "Creamy milk tea swirled with caramelized brown sugar syrup and brown sugar crystal bubbles.",
      "16oz $5.95 · 22oz $6.95"
    ),
    photoItem(
      "item-bev-tea-lattes",
      "cat-beverages",
      "Jasmine, Matcha, Mango, Strawberry & Taro Tea Lattes",
      "/assets/spothopper/drinks/specialty-drinks1.jpg",
      2,
      5.95,
      ["Tea Latte", "Boba Available"],
      "Handcrafted Jasmine Green, Matcha, Taro Creamy, Mango, and Strawberry Tea Lattes (available with brown sugar crystal bubbles).",
      "16oz $5.95 · 22oz $6.95"
    ),
    photoItem(
      "item-bev-fruit-teas",
      "cat-beverages",
      "Fruit Refresh Teas (Passion Fruit, Peach, Mango, Strawberry)",
      "/assets/spothopper/drinks/specialty-drinks1.jpg",
      3,
      4.99,
      ["Fruit Tea", "Yogurt Popping Bubbles"],
      "Chilled fruit green & black teas topped with yogurt popping bubbles.",
      "16oz $4.99 · 22oz $5.99"
    ),
    photoItem(
      "item-bev-smoothies",
      "cat-beverages",
      "Fruit Smoothies (Mango, Passion Fruit, Strawberry, Peach)",
      "/assets/spothopper/drinks/specialty-drinks1.jpg",
      4,
      6.15,
      ["Smoothie", "22oz"],
      "Rich, creamy blended fruit smoothies served ice-cold.",
      "22oz $6.15"
    ),
    photoItem(
      "item-bev-lemonades",
      "cat-beverages",
      "Lemonades & Citrus Teas (Classic, Rose Blossom, Grapefruit, Lemon Tea)",
      "/assets/spothopper/drinks/specialty-drinks1.jpg",
      5,
      4.99,
      ["Lemonade"],
      "Classic Lemonade, Rose Blossom Lemonade, Grapefruit Lemonade, Lemon Black Tea, and Lemon Green Tea.",
      "16oz $4.99 · 22oz $5.95"
    ),
    photoItem(
      "item-bev-pure-leaf",
      "cat-beverages",
      "Pure Leaf Iced Black & Green Teas",
      "/assets/spothopper/drinks/specialty-drinks1.jpg",
      6,
      3.95,
      ["Unsweetened / Sweetened"],
      "Freshly brewed Iced Black Tea or Iced Green Tea, available unsweetened or sweetened.",
      "16oz $3.95 · 22oz $4.95"
    ),

    // Pan-Fried Noodles (11 — TV Menu #2)
    photoItem(
      "item-pf-house-lo-mein",
      "cat-pan-fried-noodles",
      "House Pan Fried Lo Mein",
      "/assets/food/lo-mein-noodle/house-pan-fried-lo-mein.jpg",
      1,
      17.95,
      [],
      "Springy lo mein noodles pan-fried with beef, shrimp, chicken, and fresh vegetables in a savory sauce."
    ),
    photoItem(
      "item-pf-beef-lo-mein",
      "cat-pan-fried-noodles",
      "Beef Pan Fried Lo Mein Noodle",
      "/assets/food/lo-mein-noodle/beef-pan-fried-lo-mein-noodle.jpg",
      2,
      17.75,
      [],
      "Springy lo mein noodles pan-fried with sliced beef and fresh vegetables in a savory sauce."
    ),
    photoItem(
      "item-pf-chicken-lo-mein",
      "cat-pan-fried-noodles",
      "Chicken Pan Fried Lo Mein Noodle",
      "/assets/food/lo-mein-noodle/chicken-pan-fried-lo-mein-noodle.jpg",
      3,
      16.5,
      [],
      "Springy lo mein noodles pan-fried with tender chicken and fresh vegetables in a savory sauce."
    ),
    photoItem(
      "item-pf-shrimp-lo-mein",
      "cat-pan-fried-noodles",
      "Shrimp Pan Fried Lo Mein Noodle",
      "/assets/food/lo-mein-noodle/shrimp-pan-fried-lo-mein-noodle.jpg",
      4,
      16.95,
      [],
      "Springy lo mein noodles pan-fried with shrimp and fresh vegetables in a savory sauce."
    ),
    photoItem(
      "item-pf-veg-lo-mein",
      "cat-pan-fried-noodles",
      "Vegetable Pan Fried Lo Mein Noodle",
      "/assets/food/lo-mein-noodle/vegetable-pan-fried-lo-mein-noodle.jpg",
      5,
      15.75,
      ["Vegetarian"],
      "Springy lo mein noodles pan-fried with assorted fresh vegetables in a savory sauce."
    ),
    photoItem(
      "item-pf-house-rice-noodle",
      "cat-pan-fried-noodles",
      "House Pan Fried Rice Noodle",
      "/assets/food/lo-mein-noodle/house-pan-fried-rice-noodle.jpg",
      6,
      17.5,
      [],
      "Rice noodles stir-fried with beef, shrimp, chicken, egg, and fresh vegetables."
    ),
    photoItem(
      "item-pf-beef-rice-noodle",
      "cat-pan-fried-noodles",
      "Beef Pan Fried Rice Noodle",
      "/assets/food/lo-mein-noodle/beef-pan-fried-rice-noodle.jpg",
      7,
      17.95,
      [],
      "Rice noodles stir-fried with tender beef, egg, and fresh vegetables."
    ),
    photoItem(
      "item-pf-chicken-rice-noodle",
      "cat-pan-fried-noodles",
      "Chicken Pan Fried Rice Noodle",
      "/assets/food/lo-mein-noodle/chicken-pan-fried-rice-noodle.jpg",
      8,
      16.5,
      [],
      "Thin rice noodles stir-fried with chicken, egg, and fresh vegetables."
    ),
    photoItem(
      "item-pf-shrimp-rice-noodle",
      "cat-pan-fried-noodles",
      "Shrimp Pan Fried Rice Noodle",
      "/assets/food/lo-mein-noodle/shrimp-pan-fried-rice-noodle.jpg",
      9,
      17.95,
      [],
      "Rice noodles stir-fried with shrimp, egg, and fresh vegetables."
    ),
    photoItem(
      "item-pf-sin-chew",
      "cat-pan-fried-noodles",
      "Sin Chew Pan Fried Rice Noodles",
      "/assets/food/lo-mein-noodle/sin-chew-pan-fried-rice-noodles.jpg",
      10,
      17.95,
      ["Curry"],
      "Curry-flavored rice noodles stir-fried with beef, chicken, shrimp, egg, and fresh vegetables."
    ),
    photoItem(
      "item-pf-veg-rice-noodle",
      "cat-pan-fried-noodles",
      "Vegetable Pan Fried Rice Noodle",
      "/assets/food/lo-mein-noodle/vegetable-pan-fried-rice-noodle.jpg",
      11,
      15.95,
      ["Vegetarian"],
      "Rice noodles stir-fried with eggs and assorted fresh vegetables."
    ),

    // Fried Rice (7 — TV Menu #2)
    photoItem(
      "item-fr-house",
      "cat-fried-rice",
      "House Fried Rice",
      "/assets/food/fried-rice/house-fried-rice.jpg",
      1,
      16.95,
      [],
      "Wok-tossed fried rice with beef, shrimp, chicken, egg, peas, carrots, onions, and scallions."
    ),
    photoItem(
      "item-fr-roast-pork",
      "cat-fried-rice",
      "Roast Pork Fried Rice",
      "/assets/food/fried-rice/roast-pork-fried-rice.jpg",
      2,
      14.95,
      [],
      "Wok-tossed fried rice with roast pork, egg, peas, carrots, onions, and scallions."
    ),
    photoItem(
      "item-fr-chicken",
      "cat-fried-rice",
      "Chicken Fried Rice",
      "/assets/food/fried-rice/chicken-fried-rice.jpg",
      3,
      14.95,
      [],
      "Wok-tossed fried rice with chicken, egg, peas, carrots, onions, and scallions."
    ),
    photoItem(
      "item-fr-beef",
      "cat-fried-rice",
      "Beef Fried Rice",
      "/assets/food/fried-rice/beef-fried-rice.jpg",
      4,
      16.95,
      [],
      "Wok-tossed fried rice with beef, egg, peas, carrots, onions, and scallions."
    ),
    photoItem(
      "item-fr-shrimp",
      "cat-fried-rice",
      "Shrimp Fried Rice",
      "/assets/food/fried-rice/shrimp-fried-rice.jpg",
      5,
      16.95,
      [],
      "Wok-tossed fried rice with shrimp, egg, peas, carrots, onions, and scallions."
    ),
    photoItem(
      "item-fr-vegetable",
      "cat-fried-rice",
      "Vegetable Fried Rice",
      "/assets/food/fried-rice/vegetable-fried-rice.jpg",
      6,
      14.95,
      ["Vegetarian"],
      "Wok-tossed fried rice with assorted fresh vegetables, egg, peas, carrots, and scallions."
    ),
    photoItem(
      "item-fr-plain",
      "cat-fried-rice",
      "Plain Fried Rice",
      "/assets/food/fried-rice/plain-fried-rice.jpg",
      7,
      9.95,
      ["Vegetarian"],
      "Classic wok-tossed fried rice prepared with egg, peas, carrots, and scallions.",
      "$9.95 (M) · $11.95 (L)"
    ),

    // Soups (3 — TV Menu #3)
    photoItem(
      "item-soup-hot-sour",
      "cat-soups",
      "Hot & Sour Soup",
      "/assets/food/soups/hot-sour-soup.jpg",
      1,
      5.95,
      ["Spicy"],
      "Classic Chinese soup with black mushroom, chicken, bamboo shoots, tofu, and egg in a tangy savory broth."
    ),
    photoItem(
      "item-soup-egg-drop",
      "cat-soups",
      "Egg Drop Soup",
      "/assets/food/soups/egg-drop-soup.jpg",
      2,
      5.1,
      [],
      "Comforting soup featuring silky ribbons of egg gently swirled into a light, seasoned broth."
    ),
    photoItem(
      "item-soup-miso",
      "cat-soups",
      "Miso Soup",
      "/assets/food/soups/miso-soup.jpg",
      3,
      5.25,
      [],
      "Traditional Japanese miso soup made with savory fermented soybean paste, tofu, seaweed, and scallions."
    ),

    // Desserts (7 — TV Menu #3)
    photoItem(
      "item-des-sesame-ball",
      "cat-desserts",
      "Sesame Ball (4 Pieces)",
      "/assets/food/dessert/sesame-ball.jpg",
      1,
      8.5,
      [],
      "Golden glutinous rice balls filled with sweet red bean paste and coated with sesame seeds."
    ),
    photoItem(
      "item-des-pumpkin-cake",
      "cat-desserts",
      "Pumpkin Cake",
      "/assets/food/dessert/pumpkin-cake.jpg",
      2,
      8.5,
      [],
      "Warm, lightly crisp sweet pumpkin cakes."
    ),
    photoItem(
      "item-des-coconut-ripieno",
      "cat-desserts",
      "Coconut Ripieno",
      "/assets/food/dessert/coconut-ripieno.jpg",
      3,
      8.0,
      [],
      "Refreshing coconut sorbet served inside a real coconut shell."
    ),
    photoItem(
      "item-des-mochi",
      "cat-desserts",
      "Mochi (4pcs)",
      "/assets/food/dessert/mochi.jpg",
      4,
      8.95,
      [],
      "Soft sweet rice cake ice cream bites in Vanilla, Mango, or Strawberry."
    ),
    photoItem(
      "item-des-cheesecake",
      "cat-desserts",
      "Cheesecake",
      "/assets/food/dessert/cheesecake.jpg",
      5,
      9.75,
      [],
      "Classic rich and creamy New York-style cheesecake slice."
    ),
    photoItem(
      "item-des-tiramisu",
      "cat-desserts",
      "Tiramisu",
      "/assets/food/dessert/tiramisu.jpg",
      6,
      10.0,
      [],
      "Espresso-soaked ladyfingers layered with velvety mascarpone cream."
    ),
    photoItem(
      "item-des-apple-pie",
      "cat-desserts",
      "Apple Pie",
      "/assets/food/dessert/apple-pie.jpg",
      7,
      9.75,
      [],
      "Golden baked apple pastry served warm."
    ),
  ],
  addons: [
    {
      id: "addon-extra-entree",
      name: "Additional Entrée / Substitute Base",
      price: 3.0,
      confirmed: true,
      visible: true,
    },
    {
      id: "addon-canned-drink",
      name: "Can of Soda or Spring Water (Lunch Add-On)",
      price: 1.5,
      confirmed: true,
      visible: true,
    },
    {
      id: "addon-bottled-soda",
      name: "Bottle Soda (Lunch Add-On)",
      price: 2.5,
      confirmed: true,
      visible: true,
    },
    {
      id: "addon-soup",
      name: "Miso Soup or Hot & Sour Soup",
      price: 2.5,
      confirmed: true,
      visible: true,
    },
  ],
  promotions: [
    {
      id: "promo-lunch-special",
      title: "Weekday Lunch Special — $13.99",
      subtitle:
        "Includes a complimentary canned beverage or miso soup.",
      categoryLabel: "Lunch Promotion",
      badgeText: "Lunch Special",
      imageUrl: "/assets/food/lunch-special/general-tso-s-chicken.jpg",
      imageAlt: "Emperor Dumpling Lunch Special",
      priceHighlight: "$13.99",
      ctaLabel: "View Lunch Options",
      ctaUrl: "/menu?category=build-your-own-lunch-box",
      startDate: "2026-01-01",
      endDate: "2026-12-31",
      locationSlug: "all",
      active: false,
    },
  ],
  locations: [
    {
      id: "loc-times-square",
      slug: "times-square",
      name: "Times Square",
      neighborhoodTag: "Theater District & 8th Ave",
      address: "688 8th Ave",
      cityState: "New York, NY",
      zipCode: "10036",
      phone: "(646) 838-5599",
      email: "8ave@emperor-dumpling.com",
      hours: "Daily 10:00 AM – 12:00 AM",
      holidayHours: "",
      orderingUrl:
        "https://toast.app/r/emperor-dumpling-8th-ave-nro-688-8th-avenue/order",
      cateringUrl: "",
      mapsDirectionsUrl:
        "https://www.google.com/maps/search/?api=1&query=688+8th+Ave+New+York+NY+10036",
      googleReviewUrl: "https://g.page/r/CWAIF7YWhCJoEAE/review",
      coordinates: { lat: 40.758, lng: -73.9896 },
      storePhotoUrl: "/assets/stores/times-square.jpg",
      storePhotoAlt: "Emperor Dumpling Times Square storefront at 688 8th Ave",
      services: [
        "Dine-In",
        "Takeout",
        "Online Ordering",
        "Delivery",
        "Catering",
      ],
      nearbyLandmarks: ["Broadway & Theater District", "Midtown West"],
      cateringNote:
        "Serving Times Square offices, theaters, and Midtown West group orders.",
      introParagraph:
        "Emperor Dumpling Times Square is a Chinese restaurant at 688 8th Ave, in the Theater District on the edge of Hell's Kitchen, a short walk from Times Square, Broadway theaters and the Port Authority Bus Terminal. We're open daily from 10:00 AM to midnight, so you can stop by for lunch, before a show, or for late-night Chinese food after one. Order housemade dumplings, soup pork buns, soup noodles, rice bowls and build-your-own lunch boxes, and get a free drink with our lunch special. Dine in, take out, or order online for delivery. Our private upstairs room hosts birthdays, family celebrations, corporate mixers and pre-theater dinners, and we cater for offices, theaters and group orders around Midtown West.",
      lunchBoxPricing: {
        classic: 12.5,
        deluxe: 14.5,
        ultimate: 16.5,
        confirmed: true,
      },
      lunchSpecial: {
        enabled: true,
        title: "Large Portion Lunch Special",
        price: 13.99,
        description:
          "Daily 11:00 AM – 3:30 PM. Includes a FREE Can of Soda or Spring Water (Miso Soup or Hot & Sour Soup +$2.50).",
        confirmed: true,
      },
      seoTitle:
        "Dumplings & Chinese Food Near Times Square | Emperor Dumpling",
      seoDescription:
        "Order Housemade Dumplings, soup noodles, rice bowls, and lunch boxes from Emperor Dumpling Times Square at 688 8th Ave, New York, NY 10036.",
    },
    {
      id: "loc-herald-square",
      slug: "herald-square",
      name: "Herald Square",
      neighborhoodTag: "6th Ave & Midtown South",
      address: "820 6th Ave",
      cityState: "New York, NY",
      zipCode: "10001",
      phone: "(646) 422-7128",
      email: "info@emperor-dumpling.com",
      hours: "Daily 10:30 AM – 9:30 PM",
      holidayHours: "",
      orderingUrl:
        "https://emperordumpling6th.fronteats.com/#/pos/order/index?channelOrderingId=3",
      cateringUrl: "",
      mapsDirectionsUrl:
        "https://www.google.com/maps/search/?api=1&query=820+6th+Ave+New+York+NY+10001",
      googleReviewUrl: "https://g.page/r/CaS5L2e6LZcCEAE/review",
      coordinates: { lat: 40.7462, lng: -73.9901 },
      storePhotoUrl: "/assets/stores/herald-square.jpg",
      storePhotoAlt: "Emperor Dumpling Herald Square storefront at 820 6th Ave",
      services: [
        "Dine-In",
        "Takeout",
        "Online Ordering",
        "Delivery",
        "Catering",
      ],
      nearbyLandmarks: ["Herald Square", "Koreatown / 6th Ave Corridor"],
      cateringNote:
        "Convenient catering pickup and office delivery near Herald Square and 6th Avenue.",
      introParagraph:
        "Emperor Dumpling Herald Square is at 820 6th Ave, a few blocks from Herald Square and the Koreatown / 6th Ave corridor. We're open daily from 10:30 AM to 9:30 PM, serving housemade dumplings, soup noodles, rice bowls and build-your-own lunch boxes. Our lunch special comes with a free canned drink or spring water. Eat in, grab takeout, or order online for delivery. Planning for a group? We offer catering pickup and office delivery around Herald Square and 6th Avenue.",
      lunchBoxPricing: {
        classic: 10.99,
        deluxe: 11.99,
        ultimate: 13.99,
        confirmed: true,
      },
      lunchSpecial: {
        enabled: true,
        title: "Large Portion Lunch Special",
        price: 13.99,
        description:
          "Daily 11:00 AM – 3:30 PM. Includes a FREE Can of Soda or Spring Water (Miso Soup or Hot & Sour Soup +$2.50).",
        confirmed: true,
      },
      seoTitle:
        "Chinese Restaurant Near Herald Square & Koreatown",
      seoDescription:
        "Order Housemade Dumplings, customizable lunch boxes, and Chinese favorites from Emperor Dumpling Herald Square at 820 6th Ave, New York, NY 10001.",
    },
    {
      id: "loc-chelsea",
      slug: "chelsea",
      name: "Chelsea",
      neighborhoodTag: "7th Ave & Chelsea",
      address: "293 7th Ave",
      cityState: "New York, NY",
      zipCode: "10001",
      phone: "(718) 709-9999",
      email: "7ave@emperor-dumpling.com",
      hours: "Mon–Sat 10:30 AM – 9:00 PM · Sun 10:30 AM – 8:30 PM",
      holidayHours: "",
      orderingUrl:
        "https://order.toasttab.com/online/emperor-dumpling-7th-ave-293-7th-avenue",
      cateringUrl: "",
      mapsDirectionsUrl:
        "https://www.google.com/maps/search/?api=1&query=293+7th+Ave+New+York+NY+10001",
      googleReviewUrl: "https://g.page/r/CSDWAia3dV3lEAE/review",
      coordinates: { lat: 40.7463, lng: -73.9937 },
      storePhotoUrl: "/assets/stores/chelsea.jpg",
      storePhotoAlt: "Emperor Dumpling Chelsea storefront at 293 7th Ave",
      services: [
        "Dine-In",
        "Takeout",
        "Online Ordering",
        "Delivery",
        "Catering",
      ],
      nearbyLandmarks: [
        "Madison Square Garden",
        "Fashion Institute of Technology (FIT)",
      ],
      cateringNote:
        "Fresh catering trays and boxed lunches for Chelsea studios, offices, and events.",
      introParagraph:
        "Emperor Dumpling Chelsea is at 293 7th Ave, about a 6-minute walk from Madison Square Garden and close to the Fashion Institute of Technology (FIT). We're open Monday to Saturday from 10:30 AM to 9:00 PM and Sunday from 10:30 AM to 8:30 PM. Come in for housemade dumplings, soup noodles, rice bowls and lunch boxes, with a free drink on our lunch special from 11:00 AM to 3:30 PM. Dine in, take out or order delivery, or book catering trays and boxed lunches for studios, offices and events in Chelsea.",
      lunchBoxPricing: {
        classic: 11.99,
        deluxe: 13.99,
        ultimate: 15.99,
        confirmed: true,
      },
      lunchSpecial: {
        enabled: true,
        title: "Large Portion Lunch Special",
        price: 13.99,
        description:
          "Daily 11:00 AM – 3:30 PM. Includes a FREE Can of Soda or Spring Water (Miso Soup or Hot & Sour Soup +$2.50).",
        confirmed: true,
      },
      seoTitle:
        "Chinese Food in Chelsea Near Madison Square Garden",
      seoDescription:
        "Visit Emperor Dumpling Chelsea at 293 7th Ave, New York, NY 10001 for Housemade Dumplings, soup noodles, rice bowls, and online ordering.",
    },
    {
      id: "loc-midtown-east",
      slug: "midtown-east",
      name: "Midtown East",
      neighborhoodTag: "3rd Ave & Midtown East",
      address: "685 3rd Ave, Store 104",
      cityState: "New York, NY",
      zipCode: "10017",
      phone: "(646) 398-8998",
      email: "3ave@emperor-dumpling.com",
      hours: "Mon–Fri 11:00 AM – 9:00 PM · Sat–Sun 11:00 AM – 8:30 PM",
      holidayHours: "",
      orderingUrl:
        "https://emperordumpling.fronteats.com/#/pos/order/index?channelOrderingId=3&mid=122583",
      cateringUrl: "",
      mapsDirectionsUrl:
        "https://www.google.com/maps/search/?api=1&query=685+3rd+Ave+New+York+NY+10017",
      googleReviewUrl: "https://g.page/r/CctWRmQUjsvQEAE/review",
      coordinates: { lat: 40.7515, lng: -73.9737 },
      storePhotoUrl: "/assets/stores/midtown-east.jpg",
      storePhotoAlt: "Emperor Dumpling Midtown East storefront at 685 3rd Ave, Store 104",
      services: [
        "Dine-In",
        "Takeout",
        "Online Ordering",
        "Delivery",
        "Catering",
      ],
      nearbyLandmarks: ["3rd Avenue Corridor", "Midtown East Offices"],
      cateringNote:
        "Designed for Midtown East corporate lunches, team meetings, and 3rd Avenue commuters.",
      introParagraph:
        "Emperor Dumpling Midtown East is at 685 3rd Ave, Store 104, along the 3rd Avenue corridor and close to Midtown East offices. We're open daily from 11:00 AM, until 9:00 PM on weekdays and 8:30 PM on weekends. It's an easy stop for a quick Chinese lunch: housemade dumplings, soup noodles, rice bowls and lunch boxes, with a free drink on our lunch special from 11:00 AM to 3:30 PM. Dine in, take out or order delivery, and ask us about catering for corporate lunches and team meetings.",
      lunchBoxPricing: {
        classic: 11.99,
        deluxe: 13.99,
        ultimate: 15.99,
        confirmed: true,
      },
      lunchSpecial: {
        enabled: true,
        title: "Large Portion Lunch Special",
        price: 13.99,
        description:
          "Daily 11:00 AM – 3:30 PM. Includes a FREE Can of Soda or Spring Water (Miso Soup or Hot & Sour Soup +$2.50).",
        confirmed: true,
      },
      seoTitle:
        "Chinese Food in Midtown East, Manhattan | Emperor Dumpling",
      seoDescription:
        "Order online from Emperor Dumpling Midtown East at 685 3rd Ave, Store 104, New York, NY 10017. Housemade Dumplings, lunch specials, and corporate catering.",
    },
    {
      id: "loc-upper-east-side",
      slug: "upper-east-side",
      name: "Upper East Side",
      neighborhoodTag: "Madison Ave & UES",
      address: "1396 Madison Ave",
      cityState: "New York, NY",
      zipCode: "10029",
      phone: "(212) 786-5918",
      email: "5th@emperor-dumpling.com",
      hours: "Mon–Fri 10:30 AM – 9:00 PM · Sat–Sun 11:00 AM – 8:30 PM",
      holidayHours: "",
      orderingUrl:
        "https://order.toasttab.com/online/emperor-dumpling-madison-ave-nro-1396-madison-avenue",
      cateringUrl: "",
      mapsDirectionsUrl:
        "https://www.google.com/maps/search/?api=1&query=1396+Madison+Ave+New+York+NY+10029",
      googleReviewUrl: "https://g.page/r/Cbwb4IUx45bJEAE/review",
      coordinates: { lat: 40.788, lng: -73.9537 },
      storePhotoUrl: "/assets/stores/upper-east-side.jpg",
      storePhotoAlt:
        "Emperor Dumpling Upper East Side storefront at 1396 Madison Ave",
      services: [
        "Dine-In",
        "Takeout",
        "Online Ordering",
        "Delivery",
        "Catering",
      ],
      nearbyLandmarks: ["Museum Mile", "Madison Avenue"],
      cateringNote:
        "Neighborhood dine-in, takeout, and group catering on Madison Avenue.",
      introParagraph:
        "Emperor Dumpling Upper East Side is at 1396 Madison Ave, near Museum Mile. We're open Monday to Friday from 10:30 AM to 9:00 PM and weekends from 11:00 AM to 8:30 PM. Enjoy housemade dumplings, soup noodles, rice bowls and lunch boxes, with a free drink on our lunch special from 11:00 AM to 3:30 PM. Sit down for a neighborhood meal, pick up takeout, or order online for delivery. We also offer group catering on Madison Avenue.",
      lunchBoxPricing: {
        classic: 11.99,
        deluxe: 13.99,
        ultimate: 15.99,
        confirmed: true,
      },
      lunchSpecial: {
        enabled: true,
        title: "Large Portion Lunch Special",
        price: 13.99,
        description:
          "Daily 11:00 AM – 3:30 PM. Includes a FREE Can of Soda or Spring Water (Miso Soup or Hot & Sour Soup +$2.50).",
        confirmed: true,
      },
      seoTitle:
        "Chinese Food on the Upper East Side | Emperor Dumpling",
      seoDescription:
        "Visit Emperor Dumpling Upper East Side at 1396 Madison Ave, New York, NY 10029 for Housemade Dumplings, noodles, rice bowls, and online ordering.",
    },
  ],
};
