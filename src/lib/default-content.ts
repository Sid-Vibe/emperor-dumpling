import type { MenuItem, SiteContent } from "./types";

function photoItem(
  id: string,
  categoryId: string,
  name: string,
  imageUrl: string,
  sortOrder: number,
  basePrice: number | null = null,
  tags: string[] = [],
  description = ""
): MenuItem {
  return {
    id,
    categoryId,
    name,
    description,
    imageUrl,
    imageAlt: `${name} — Emperor Dumpling`,
    basePrice,
    locationPrices: {},
    availableAtLocations: [],
    tags,
    visible: true,
    sortOrder,
  };
}

export const INITIAL_SITE_CONTENT: SiteContent = {
  version: 7,
  updatedAt: "2026-12-02T00:00:00.000Z",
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
      "Emperor Dumpling | Housemade Dumplings & Chinese Fast-Casual in Manhattan, NYC",
    defaultSeoDescription:
      "Discover Housemade Dumplings, soup noodles, rice bowls, and customizable lunch boxes across five Manhattan NYC locations: Times Square, Herald Square, Chelsea, Midtown East, and Upper East Side.",
  },
  homepage: {
    heroHeadline: "Housemade Dumplings. Authentic Chinese Flavors.",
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
    housemadeImageUrl: "/assets/spothopper/food_groups/dumpling-trio2.jpg",
    housemadeImageAlt:
      "Emperor Dumpling pan-fried, boiled, and soup dumplings trio",
    lunchHeading: "Lunch Specials & Customizable Lunch Boxes",
    lunchSubheading:
      "Build your midday meal with Classic, Deluxe, and Ultimate Lunch Box options—priced specifically for each Manhattan location.",
    lunchImageUrl: "/assets/food/lunch-special/general-tso-s-chicken.jpg",
    lunchImageAlt: "Emperor Dumpling General Tso's Chicken lunch special plate",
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
      "An independent Chinese fast-casual dining brand serving five neighborhoods across Manhattan, New York City.",
    heroImageUrl: "/assets/food/dim-sum/crystal-shrimp-dumpling.jpg",
    introParagraph:
      "Emperor Dumpling was built on a straightforward promise: serve Housemade Dumplings and authentic Chinese comfort food in a modern, approachable Manhattan setting. From Times Square to the Upper East Side, each location connects directly with our guests for dine-in, takeout, delivery, and catering.",
    sections: [
      {
        title: "Our Competitive Advantage: Made In-House",
        body: "Making dumplings in-house is the centerpiece of our kitchen identity. Guests choose Emperor Dumpling because they value freshness, care, and reliable quality during a busy New York workday or evening meal.",
      },
      {
        title: "Direct Neighborhood Connection",
        body: "Each of our five Manhattan locations operates with its own storefront team, location-specific menu pricing, and direct online ordering channel—giving guests a clear, transparent path from our kitchen to their table.",
      },
    ],
    seoTitle: "Our Story | Housemade Dumplings in Manhattan | Emperor Dumpling",
    seoDescription:
      "Learn about Emperor Dumpling's commitment to Housemade Dumplings and authentic Chinese fast-casual dining across five Manhattan locations.",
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
      "Submit your event details below for tailored coordination with your nearest Manhattan storefront, or link your direct catering ordering portal in the Admin CMS.",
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
      "Catering package menus and per-tray pricing can be added directly in the Admin CMS. Use the inquiry form below to coordinate any Manhattan office or group event.",
    seoTitle:
      "Chinese Catering Manhattan NYC | Corporate Lunches & Events | Emperor Dumpling",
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
        "Our signature offering—prepared in-house, served steamed or pan-fried.",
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
        "Comforting noodle and rice noodle soups crafted for crisp Manhattan afternoons.",
      imageUrl: "/assets/spothopper/food_groups/noodle-soups1.jpg",
      imageAlt: "Soup Noodles at Emperor Dumpling",
      visible: true,
      sortOrder: 2,
    },
    {
      id: "cat-rice-bowls",
      name: "Rice Bowls",
      slug: "rice-bowls",
      description:
        "Balanced, flavorful over-rice bowls designed for quick takeout or dine-in.",
      imageUrl: "/assets/food/main-menu/roast-duck-over-rice.jpg",
      imageAlt: "Rice Bowls at Emperor Dumpling",
      visible: true,
      sortOrder: 3,
    },
    {
      id: "cat-entrees",
      name: "Chinese Entrées",
      slug: "chinese-entrees",
      description:
        "Authentic Chinese classics prepared to pair with rice, noodles, or lunch boxes.",
      imageUrl: "/assets/food/main-menu/general-tso-s-chicken.jpg",
      imageAlt: "Chinese Entrees at Emperor Dumpling",
      visible: true,
      sortOrder: 4,
    },
    {
      id: "cat-lunch-box",
      name: "Build Your Own Lunch Box",
      slug: "build-your-own-lunch-box",
      description:
        "Customizable Classic, Deluxe, and Ultimate Lunch Box combinations with optional add-ons.",
      imageUrl: "/assets/food/lunch-special/mongolian-beef-over-rice.jpg",
      imageAlt: "Build Your Own Lunch Box at Emperor Dumpling",
      visible: true,
      sortOrder: 5,
    },
    {
      id: "cat-appetizers",
      name: "Appetizers & Dim Sum",
      slug: "appetizers",
      description:
        "Steamed buns, dim sum classics, scallion pancakes, and crisp small plates.",
      imageUrl: "/assets/spothopper/food_groups/dim-sum-steamer-baskets1.jpg",
      imageAlt: "Appetizers and Dim Sum at Emperor Dumpling",
      visible: true,
      sortOrder: 6,
    },
    {
      id: "cat-beverages",
      name: "Beverages",
      slug: "beverages",
      description:
        "Signature bubble teas, fruit teas, and refreshing canned or bottled drinks.",
      imageUrl: "/assets/spothopper/drinks/specialty-drinks1.jpg",
      imageAlt: "Emperor Dumpling Specialty Drinks",
      visible: true,
      sortOrder: 7,
    },
    {
      id: "cat-pan-fried-noodles",
      name: "Pan-Fried Noodles",
      slug: "pan-fried-noodles",
      description:
        "Savory pan-fried Lo Mein and Rice Noodles with classic meats, seafood, or vegetables.",
      imageUrl: "/assets/food/lo-mein-noodle/house-pan-fried-lo-mein.jpg",
      imageAlt: "House Pan Fried Lo Mein at Emperor Dumpling",
      visible: true,
      sortOrder: 8,
    },
    {
      id: "cat-fried-rice",
      name: "Fried Rice",
      slug: "fried-rice",
      description:
        "Wok-tossed fried rice plates crafted to order across seven variations.",
      imageUrl: "/assets/food/fried-rice/house-fried-rice.jpg",
      imageAlt: "House Fried Rice at Emperor Dumpling",
      visible: true,
      sortOrder: 9,
    },
    {
      id: "cat-soups",
      name: "Soups",
      slug: "soups",
      description:
        "Traditional Egg Drop, Hot & Sour, and Miso soups served warm.",
      imageUrl: "/assets/food/soups/hot-sour-soup.jpg",
      imageAlt: "Hot and Sour Soup at Emperor Dumpling",
      visible: true,
      sortOrder: 10,
    },
    {
      id: "cat-desserts",
      name: "Desserts",
      slug: "desserts",
      description:
        "Traditional sesame balls, pumpkin cake, coconut ripieno, and sweet finishes.",
      imageUrl: "/assets/food/dessert/sesame-ball.jpg",
      imageAlt: "Sesame Ball dessert at Emperor Dumpling",
      visible: true,
      sortOrder: 11,
    },
  ],
  menuItems: [
    // Build Your Own Lunch Box (supplied initial pricing)
    {
      id: "item-classic-lunch-box",
      categoryId: "cat-lunch-box",
      name: "Classic Lunch Box",
      description: "Customizable classic lunch box tier (location-specific pricing).",
      imageUrl: "/assets/food/lunch-special/chicken-broccoli-over-rice.jpg",
      imageAlt: "Classic Lunch Box",
      basePrice: 11.99,
      locationPrices: {
        "times-square": 12.5,
        "herald-square": 10.99,
        chelsea: 11.99,
        "midtown-east": 11.99,
        "upper-east-side": 11.99,
      },
      availableAtLocations: [],
      tags: ["Customizable", "Lunch Box"],
      visible: true,
      sortOrder: 1,
    },
    {
      id: "item-deluxe-lunch-box",
      categoryId: "cat-lunch-box",
      name: "Deluxe Lunch Box",
      description: "Customizable deluxe lunch box tier (location-specific pricing).",
      imageUrl: "/assets/food/lunch-special/mongolian-beef-over-rice.jpg",
      imageAlt: "Deluxe Lunch Box",
      basePrice: 13.99,
      locationPrices: {
        "times-square": 14.5,
        "herald-square": 11.99,
        chelsea: 13.99,
        "midtown-east": 13.99,
        "upper-east-side": 13.99,
      },
      availableAtLocations: [],
      tags: ["Customizable", "Lunch Box"],
      visible: true,
      sortOrder: 2,
    },
    {
      id: "item-ultimate-lunch-box",
      categoryId: "cat-lunch-box",
      name: "Ultimate Lunch Box",
      description: "Customizable ultimate lunch box tier (location-specific pricing).",
      imageUrl: "/assets/food/lunch-special/pork-ribs-over-rice.jpg",
      imageAlt: "Ultimate Lunch Box",
      basePrice: 15.99,
      locationPrices: {
        "times-square": 16.5,
        "herald-square": 13.99,
        chelsea: 15.99,
        "midtown-east": 15.99,
        "upper-east-side": 15.99,
      },
      availableAtLocations: [],
      tags: ["Customizable", "Lunch Box"],
      visible: true,
      sortOrder: 3,
    },
    {
      id: "item-lunch-special",
      categoryId: "cat-lunch-box",
      name: "Lunch Special",
      description:
        "Includes a complimentary canned beverage or miso soup (subject to confirmation).",
      imageUrl: "/assets/food/lunch-special/general-tso-s-chicken.jpg",
      imageAlt: "Emperor Dumpling Lunch Special",
      basePrice: 13.99,
      locationPrices: {
        "times-square": 13.99,
        "herald-square": 13.99,
        chelsea: 13.99,
        "midtown-east": 13.99,
        "upper-east-side": 13.99,
      },
      availableAtLocations: [],
      tags: ["Lunch Special"],
      visible: true,
      sortOrder: 4,
    },

    // Housemade Dumplings (7)
    photoItem(
      "item-house-dumpling",
      "cat-dumplings",
      "House Shrimp Pork Mushrooms Dumpling",
      "/assets/food/dumpling/house-shrimp-pork-mushrooms-dumpling.jpg",
      1,
      10.95,
      ["Housemade", "Steamed or Pan-Fried"],
      "Our signature house dumpling featuring shrimp, pork, mushrooms, corn, and fresh vegetables."
    ),
    photoItem(
      "item-pork-chives-dumpling",
      "cat-dumplings",
      "Pork and Chives Dumpling",
      "/assets/food/dumpling/pork-and-chives.jpg",
      2,
      10.95,
      ["Housemade", "Steamed or Pan-Fried"],
      "Juicy pork and fresh chives wrapped in a delicate dumpling skin."
    ),
    photoItem(
      "item-pork-bok-choy-dumpling",
      "cat-dumplings",
      "Pork and Bok Choy Dumpling",
      "/assets/food/dumpling/pork-and-bok-choy.jpg",
      3,
      10.95,
      ["Housemade", "Steamed or Pan-Fried"],
      "Savory pork and tender bok choy wrapped in our signature dumpling wrapper."
    ),
    photoItem(
      "item-chicken-dumpling",
      "cat-dumplings",
      "Chicken Dumpling",
      "/assets/food/dumpling/chicken-dumpling.jpg",
      4,
      10.95,
      ["Housemade", "Steamed or Pan-Fried"],
      "Flavorful chicken, mushrooms, and fresh vegetables wrapped in a handcrafted dumpling."
    ),
    photoItem(
      "item-shrimp-dumpling",
      "cat-dumplings",
      "Shrimp Dumpling",
      "/assets/food/dumpling/shrimp-dumpling.jpg",
      5,
      11.95,
      ["Housemade", "Steamed or Pan-Fried"],
      "Delicate handcrafted dumplings filled with juicy, seasoned shrimp."
    ),
    photoItem(
      "item-spiced-beef-dumpling",
      "cat-dumplings",
      "Spicy Beef Dumpling",
      "/assets/food/dumpling/spices-beef-dumpling.jpg",
      6,
      10.95,
      ["Housemade", "Spicy"],
      "Seasoned beef blended with vegetables and spices, wrapped in a delicate dumpling skin."
    ),
    photoItem(
      "item-veg-dumpling",
      "cat-dumplings",
      "Vegetarian Dumpling",
      "/assets/food/dumpling/vegetarian-dumpling.jpg",
      7,
      10.95,
      ["Housemade", "Vegetarian"],
      "A wholesome mix of glass noodles, cabbage, mushrooms, and fresh vegetables."
    ),

    // Soup Noodles (5)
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
      "Japanese Style Noodle",
      "/assets/food/soups-noodle/japanese-style-noodle.jpg",
      5,
      17.75,
      [],
      "Warm, comforting Japanese-style noodle soup prepared with rich broth and toppings."
    ),

    // Rice Bowls (16)
    photoItem(
      "item-rb-roast-duck",
      "cat-rice-bowls",
      "Roast Duck Over Rice",
      "/assets/food/main-menu/roast-duck-over-rice.jpg",
      1,
      17.95,
      [],
      "Succulent roast duck served over steamed rice with fresh vegetables."
    ),
    photoItem(
      "item-rb-roast-pork",
      "cat-rice-bowls",
      "Roast Pork Over Rice",
      "/assets/food/main-menu/roast-pork-over-rice.jpg",
      2,
      16.95,
      [],
      "Savory Cantonese-style roast pork served over steamed rice with fresh vegetables."
    ),
    photoItem(
      "item-rb-beef-broccoli",
      "cat-rice-bowls",
      "Beef Broccoli Over Rice",
      "/assets/food/main-menu/beef-broccoli-over-rice.jpg",
      3,
      18.34,
      [],
      "Tender sliced beef and fresh broccoli cooked in a savory brown sauce, served over steamed rice."
    ),
    photoItem(
      "item-rb-chicken-broccoli",
      "cat-rice-bowls",
      "Chicken Broccoli Over Rice",
      "/assets/food/main-menu/chicken-broccoli-over-rice.jpg",
      4,
      15.95,
      [],
      "Tender chicken and fresh broccoli cooked in a savory brown sauce, served over steamed rice."
    ),
    photoItem(
      "item-rb-shrimp-broccoli",
      "cat-rice-bowls",
      "Shrimp Broccoli Over Rice",
      "/assets/food/main-menu/shrimp-broccoli-over-rice.jpg",
      5,
      18.34,
      [],
      "Tender shrimp and fresh broccoli cooked in a savory brown sauce, served over steamed rice."
    ),
    photoItem(
      "item-rb-chicken-teriyaki",
      "cat-rice-bowls",
      "Chicken Teriyaki Over Rice",
      "/assets/food/main-menu/chicken-teriyaki-over-rice.jpg",
      6,
      18.34,
      [],
      "Grilled chicken glazed with a sweet and savory teriyaki sauce, served over steamed rice."
    ),
    photoItem(
      "item-rb-salmon-teriyaki",
      "cat-rice-bowls",
      "Salmon Teriyaki Over Rice",
      "/assets/food/main-menu/salmon-teriyaki-over-rice.jpg",
      7,
      18.5,
      [],
      "Grilled salmon glazed with a sweet and savory teriyaki sauce, served over steamed rice."
    ),
    photoItem(
      "item-rb-grilled-eel",
      "cat-rice-bowls",
      "Grilled Eel Over Rice",
      "/assets/food/main-menu/grilled-eel-over-rice.jpg",
      8,
      17.77,
      [],
      "Glazed grilled eel served over steamed rice."
    ),
    photoItem(
      "item-rb-curry-chicken",
      "cat-rice-bowls",
      "Curry Chicken Over Rice",
      "/assets/food/main-menu/curry-chicken-over-rice.jpg",
      9,
      14.95,
      [],
      "Chicken and fresh vegetables simmered in a fragrant curry sauce, served over steamed rice."
    ),
    photoItem(
      "item-rb-mala-chicken",
      "cat-rice-bowls",
      "Mala Spicy Chicken Over Rice",
      "/assets/food/main-menu/mala-spicy-chicken-over-rice.jpg",
      10,
      16.95,
      ["Spicy"],
      "Tender chicken stir-fried with dried chili peppers and Sichuan peppercorns, served over steamed rice."
    ),
    photoItem(
      "item-rb-mapo-tofu",
      "cat-rice-bowls",
      "Mapo Tofu w. Minced Beef Over Rice",
      "/assets/food/main-menu/mapo-tofu-w-minced-beef-over-rice.jpg",
      11,
      16.95,
      ["Spicy"],
      "Silky tofu and minced beef simmered in a bold, mildly spicy Sichuan-style sauce, served over steamed rice."
    ),
    photoItem(
      "item-rb-mongolian-beef",
      "cat-rice-bowls",
      "Mongolian Beef Over Rice",
      "/assets/food/main-menu/mongolian-beef-over-rice.jpg",
      12,
      17.95,
      [],
      "Tender sliced beef stir-fried with onions, red peppers, and scallions in a rich, spicy savory sauce, served over steamed rice."
    ),
    photoItem(
      "item-rb-pepper-steak",
      "cat-rice-bowls",
      "Green Pepper Steak Over Rice",
      "/assets/food/main-menu/green-pepper-steak-over-rice.jpg",
      13,
      18.34,
      [],
      "Tender beef stir-fried with green bell peppers and onions in a savory sauce, served over steamed rice."
    ),
    photoItem(
      "item-rb-pork-ribs",
      "cat-rice-bowls",
      "Pork Ribs Over Rice",
      "/assets/food/main-menu/pork-ribs-over-rice.jpg",
      14,
      14.95,
      [],
      "Tender pork ribs with soft bones cooked in a savory house sauce, served over rice."
    ),
    photoItem(
      "item-rb-pork-chop",
      "cat-rice-bowls",
      "Fried Pork Chop Over Rice",
      "/assets/food/main-menu/fried-pork-chop-over-rice.jpg",
      15,
      17.19,
      [],
      "Crispy fried pork chop served over steamed rice."
    ),
    photoItem(
      "item-rb-baby-shrimp",
      "cat-rice-bowls",
      "Baby Shrimp w. Hot Pepper Peanuts Over Rice",
      "/assets/food/main-menu/baby-shrimp-w-hot-pepper-peanuts-over-rice.jpg",
      16,
      null,
      ["Spicy"],
      "Tender baby shrimp stir-fried with hot peppers and peanuts, served over steamed rice."
    ),

    // Chinese Entrees (6)
    photoItem(
      "item-ent-general-tso",
      "cat-entrees",
      "General Tso’s Chicken",
      "/assets/food/main-menu/general-tso-s-chicken.jpg",
      1,
      17.95,
      [],
      "Crispy chicken tossed in a sweet, savory, and mildly spicy sauce with broccoli, served over steamed rice."
    ),
    photoItem(
      "item-ent-sesame-chicken",
      "cat-entrees",
      "Sesame Chicken Over Rice",
      "/assets/food/main-menu/sesame-chicken-over-rice.jpg",
      2,
      17.19,
      [],
      "Crispy chicken coated in a sweet sesame glaze and topped with toasted sesame seeds, served over steamed rice."
    ),
    photoItem(
      "item-ent-orange-chicken",
      "cat-entrees",
      "Orange Chicken",
      "/assets/food/main-menu/orange-chicken.jpg",
      3,
      16.95,
      [],
      "Crispy chicken coated in a sweet and citrusy orange sauce, served over steamed rice."
    ),
    photoItem(
      "item-ent-sweet-sour",
      "cat-entrees",
      "Sweet & Sour Chicken",
      "/assets/food/main-menu/sweet-sour-chicken.jpg",
      4,
      17.24,
      [],
      "Crispy chicken tossed in a tangy sweet and sour sauce featuring pineapple chunks and bell peppers, served over steamed rice."
    ),
    photoItem(
      "item-ent-mix-veggie-tofu",
      "cat-entrees",
      "Mix Veggie w. Tofu",
      "/assets/food/main-menu/mix-veggie-w-tofu.jpg",
      5,
      14.32,
      ["Vegetarian"],
      "Wholesome mix of assorted fresh vegetables paired with soft tofu."
    ),
    photoItem(
      "item-ent-wings",
      "cat-entrees",
      "Fried Chicken Wings",
      "/assets/food/main-menu/fried-chicken-wings.jpg",
      6,
      9.14,
      [],
      "Crispy, golden-fried chicken wings."
    ),

    // Appetizers & Dim Sum (8)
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
      "Crystal Shrimp Dumpling",
      "/assets/food/dim-sum/crystal-shrimp-dumpling.jpg",
      2,
      8.95,
      ["Dim Sum"],
      "A Cantonese dim sum classic featuring a delicate, translucent wrapper filled with juicy, seasoned shrimp."
    ),
    photoItem(
      "item-ds-siu-mai",
      "cat-appetizers",
      "Pork & Shrimp Siu Mai (4 Pieces)",
      "/assets/food/dim-sum/pork-shrimp-sul-mal-4-pieces.jpg",
      3,
      8.95,
      ["Dim Sum"],
      "Traditional open-faced steamed dumplings filled with a savory blend of pork and shrimp."
    ),
    photoItem(
      "item-ds-roast-pork-bun",
      "cat-appetizers",
      "Roast Pork Bun",
      "/assets/food/dim-sum/roast-pork-bun.jpg",
      4,
      8.75,
      ["Dim Sum"],
      "Soft, fluffy steamed buns filled with sweet and savory Cantonese-style roast pork."
    ),
    photoItem(
      "item-ds-bok-choy-bun",
      "cat-appetizers",
      "Bok Choy Pork Bun",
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
      [],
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
      "Sticky Rice with Chicken",
      "/assets/food/dim-sum/sticky-rice-with-chicken.jpg",
      8,
      9.95,
      ["Dim Sum"],
      "Glutinous rice steamed with chicken, dried shrimp, and shiitake mushrooms, wrapped in lotus leaf."
    ),

    // Beverages
    photoItem(
      "item-bev-specialty",
      "cat-beverages",
      "Specialty Bubble Tea & Fruit Teas",
      "/assets/spothopper/drinks/specialty-drinks1.jpg",
      1,
      5.95,
      ["Specialty Drinks"],
      "Freshly prepared bubble milk teas, passion fruit refreshers, and fruit smoothies."
    ),
    photoItem(
      "item-bev-canned",
      "cat-beverages",
      "Canned Soda or Water",
      "",
      2,
      1.5
    ),
    photoItem(
      "item-bev-bottled",
      "cat-beverages",
      "Bottled Soda",
      "",
      3,
      2.5
    ),

    // Pan-Fried Noodles (11)
    photoItem(
      "item-pf-house-lo-mein",
      "cat-pan-fried-noodles",
      "House Pan Fried Lo Mein",
      "/assets/food/lo-mein-noodle/house-pan-fried-lo-mein.jpg",
      1,
      17.5,
      [],
      "Springy lo mein noodles pan-fried with beef, chicken, shrimp, and fresh vegetables in a savory sauce."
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
      16.95,
      [],
      "Springy lo mein noodles pan-fried with tender chicken and fresh vegetables in a savory sauce."
    ),
    photoItem(
      "item-pf-shrimp-lo-mein",
      "cat-pan-fried-noodles",
      "Shrimp Pan Fried Lo Mein Noodle",
      "/assets/food/lo-mein-noodle/shrimp-pan-fried-lo-mein-noodle.jpg",
      4,
      null,
      [],
      "Springy lo mein noodles pan-fried with shrimp and fresh vegetables in a savory sauce."
    ),
    photoItem(
      "item-pf-veg-lo-mein",
      "cat-pan-fried-noodles",
      "Vegetable Pan Fried Lo Mein Noodle",
      "/assets/food/lo-mein-noodle/vegetable-pan-fried-lo-mein-noodle.jpg",
      5,
      null,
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
      "Rice noodles stir-fried with beef, chicken, shrimp, egg, and fresh vegetables."
    ),
    photoItem(
      "item-pf-beef-rice-noodle",
      "cat-pan-fried-noodles",
      "Beef Pan Fried Rice Noodle",
      "/assets/food/lo-mein-noodle/beef-pan-fried-rice-noodle.jpg",
      7,
      null,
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
      null,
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
      null,
      ["Vegetarian"],
      "Rice noodles stir-fried with eggs and assorted fresh vegetables."
    ),

    // Fried Rice (7)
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
      "Classic wok-tossed fried rice prepared with egg, peas, carrots, and scallions."
    ),

    // Soups (3)
    photoItem(
      "item-soup-hot-sour",
      "cat-soups",
      "Hot & Sour Soup",
      "/assets/food/soups/hot-sour-soup.jpg",
      1,
      5.95,
      ["Spicy"],
      "A classic Chinese soup with chicken, mushrooms, bamboo shoots, tofu, and egg in a tangy savory broth."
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
      "Traditional soup made with savory fermented soybean paste, tofu, seaweed, and scallions."
    ),

    // Desserts (7)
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
      "Mochi",
      "/assets/food/dessert/mochi.jpg",
      4,
      null
    ),
    photoItem(
      "item-des-cheesecake",
      "cat-desserts",
      "Cheesecake",
      "/assets/food/dessert/cheesecake.jpg",
      5,
      null
    ),
    photoItem(
      "item-des-tiramisu",
      "cat-desserts",
      "Tiramisu",
      "/assets/food/dessert/tiramisu.jpg",
      6,
      null
    ),
    photoItem(
      "item-des-apple-pie",
      "cat-desserts",
      "Apple Pie",
      "/assets/food/dessert/apple-pie.jpg",
      7,
      null
    ),
  ],
  addons: [
    {
      id: "addon-extra-entree",
      name: "Extra entrée",
      price: 3.0,
      confirmed: true,
      visible: true,
    },
    {
      id: "addon-canned-drink",
      name: "Canned soda or water",
      price: 1.5,
      confirmed: true,
      visible: true,
    },
    {
      id: "addon-bottled-soda",
      name: "Bottled soda",
      price: 2.5,
      confirmed: true,
      visible: true,
    },
    {
      id: "addon-soup",
      name: "Soup",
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
        "Includes a complimentary canned beverage or miso soup (subject to location confirmation). Editable start/end dates & details in Admin.",
      categoryLabel: "Lunch Promotion",
      badgeText: "Editable Promo",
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
      googleReviewUrl:
        "https://www.google.com/maps/search/?api=1&query=Emperor+Dumpling+688+8th+Ave+New+York+NY+10036",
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
      lunchBoxPricing: {
        classic: 12.5,
        deluxe: 14.5,
        ultimate: 16.5,
        confirmed: true,
      },
      lunchSpecial: {
        enabled: true,
        title: "Lunch Special",
        price: 13.99,
        description:
          "With a complimentary canned beverage or miso soup (subject to confirmation).",
        confirmed: false,
      },
      seoTitle:
        "Times Square (688 8th Ave) | Housemade Dumplings NYC | Emperor Dumpling",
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
      hours: "Daily 10:30 AM – 9:15 PM",
      holidayHours: "",
      orderingUrl:
        "https://emperordumpling6th.fronteats.com/#/pos/order/index?channelOrderingId=3",
      cateringUrl: "",
      mapsDirectionsUrl:
        "https://www.google.com/maps/search/?api=1&query=820+6th+Ave+New+York+NY+10001",
      googleReviewUrl:
        "https://www.google.com/maps/search/?api=1&query=Emperor+Dumpling+820+6th+Ave+New+York+NY+10001",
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
      lunchBoxPricing: {
        classic: 10.99,
        deluxe: 11.99,
        ultimate: 13.99,
        confirmed: true,
      },
      lunchSpecial: {
        enabled: true,
        title: "Lunch Special",
        price: 13.99,
        description:
          "With a complimentary canned beverage or miso soup (subject to confirmation).",
        confirmed: false,
      },
      seoTitle:
        "Herald Square (820 6th Ave) | Dumplings Near Herald Square | Emperor Dumpling",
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
      googleReviewUrl:
        "https://www.google.com/maps/search/?api=1&query=Emperor+Dumpling+293+7th+Ave+New+York+NY+10001",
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
      lunchBoxPricing: {
        classic: 11.99,
        deluxe: 13.99,
        ultimate: 15.99,
        confirmed: true,
      },
      lunchSpecial: {
        enabled: true,
        title: "Lunch Special",
        price: 13.99,
        description:
          "With a complimentary canned beverage or miso soup (subject to confirmation).",
        confirmed: false,
      },
      seoTitle:
        "Chelsea (293 7th Ave) | Dumplings Chelsea NYC | Emperor Dumpling",
      seoDescription:
        "Visit Emperor Dumpling Chelsea at 293 7th Ave, New York, NY 10001 for Housemade Dumplings, soup noodles, rice bowls, and online ordering.",
    },
    {
      id: "loc-midtown-east",
      slug: "midtown-east",
      name: "Midtown East",
      neighborhoodTag: "3rd Ave & Midtown East",
      address: "685 3rd Ave",
      cityState: "New York, NY",
      zipCode: "10017",
      phone: "(646) 398-8998",
      email: "3ave@emperor-dumpling.com",
      hours: "Mon–Fri 10:30 AM – 9:00 PM · Sat–Sun 10:30 AM – 8:30 PM",
      holidayHours: "",
      orderingUrl:
        "https://emperordumpling.fronteats.com/#/pos/order/index?channelOrderingId=3&mid=122583",
      cateringUrl: "",
      mapsDirectionsUrl:
        "https://www.google.com/maps/search/?api=1&query=685+3rd+Ave+New+York+NY+10017",
      googleReviewUrl:
        "https://www.google.com/maps/search/?api=1&query=Emperor+Dumpling+685+3rd+Ave+New+York+NY+10017",
      coordinates: { lat: 40.7515, lng: -73.9737 },
      storePhotoUrl: "/assets/stores/midtown-east.jpg",
      storePhotoAlt: "Emperor Dumpling Midtown East storefront at 685 3rd Ave",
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
      lunchBoxPricing: {
        classic: 11.99,
        deluxe: 13.99,
        ultimate: 15.99,
        confirmed: true,
      },
      lunchSpecial: {
        enabled: true,
        title: "Lunch Special",
        price: 13.99,
        description:
          "With a complimentary canned beverage or miso soup (subject to confirmation).",
        confirmed: false,
      },
      seoTitle:
        "Midtown East (685 3rd Ave) | Chinese Lunch Midtown Manhattan | Emperor Dumpling",
      seoDescription:
        "Order online from Emperor Dumpling Midtown East at 685 3rd Ave, New York, NY 10017. Housemade Dumplings, lunch specials, and corporate catering.",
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
      googleReviewUrl:
        "https://www.google.com/maps/search/?api=1&query=Emperor+Dumpling+1396+Madison+Ave+New+York+NY+10029",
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
      lunchBoxPricing: {
        classic: 11.99,
        deluxe: 13.99,
        ultimate: 15.99,
        confirmed: true,
      },
      lunchSpecial: {
        enabled: true,
        title: "Lunch Special",
        price: 13.99,
        description:
          "With a complimentary canned beverage or miso soup (subject to confirmation).",
        confirmed: false,
      },
      seoTitle:
        "Upper East Side (1396 Madison Ave) | Chinese Food Upper East Side | Emperor Dumpling",
      seoDescription:
        "Visit Emperor Dumpling Upper East Side at 1396 Madison Ave, New York, NY 10029 for Housemade Dumplings, noodles, rice bowls, and online ordering.",
    },
  ],
};
