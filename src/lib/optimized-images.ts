export const OPTIMIZED_WEBP_MAP: Record<string, string> = {
  "/assets/story/handmade-dumplings-craft.jpg":
    "/assets/story/handmade-dumplings-craft.webp",
  "/assets/spothopper/food_groups/catering-spread-11.jpg":
    "/assets/spothopper/food_groups/catering-spread-11.webp",
  "/assets/spothopper/food_groups/catering-spread-12.jpg":
    "/assets/spothopper/food_groups/catering-spread-12.webp",
  "/assets/spothopper/food_groups/rice-and-noodle-platter-spread1.jpg":
    "/assets/spothopper/food_groups/rice-and-noodle-platter-spread1.webp",
  "/assets/spothopper/food_groups/dim-sum-steamer-baskets1.jpg":
    "/assets/spothopper/food_groups/dim-sum-steamer-baskets1.webp",
  "/assets/spothopper/food_groups/noodle-soups1.jpg":
    "/assets/spothopper/food_groups/noodle-soups1.webp",
  "/assets/spothopper/food_groups/dumpling-trio2.jpg":
    "/assets/spothopper/food_groups/dumpling-trio2.webp",
  "/assets/spothopper/drinks/specialty-drinks1.jpg":
    "/assets/spothopper/drinks/specialty-drinks1.webp",
  "/assets/spothopper/drinks/specialty-drinks2.jpg":
    "/assets/spothopper/drinks/specialty-drinks2.webp",
  "/assets/interiors/dine-in-hall-1.jpg": "/assets/interiors/dine-in-hall-1.webp",
  "/assets/interiors/dine-in-hall-2.jpg": "/assets/interiors/dine-in-hall-2.webp",
  "/assets/interiors/dine-in-hall-3.jpg": "/assets/interiors/dine-in-hall-3.webp",
  "/assets/food/dumpling/house-shrimp-pork-mushrooms-dumpling.jpg":
    "/assets/food/dumpling/house-shrimp-pork-mushrooms-dumpling.webp",
  "/assets/food/main-menu/general-tso-s-chicken.jpg":
    "/assets/food/main-menu/general-tso-s-chicken.webp",
  "/assets/food/lo-mein-noodle/house-pan-fried-lo-mein.jpg":
    "/assets/food/lo-mein-noodle/house-pan-fried-lo-mein.webp",
  "/assets/food/fried-rice/roast-pork-fried-rice.jpg":
    "/assets/food/fried-rice/roast-pork-fried-rice.webp",
  "/assets/food/fried-rice/house-fried-rice.jpg":
    "/assets/food/fried-rice/house-fried-rice.webp",
  "/assets/food/soups-noodle/japanese-style-noodle.jpg":
    "/assets/food/soups-noodle/japanese-style-noodle.webp",
  "/assets/food/soups/hot-sour-soup.jpg":
    "/assets/food/soups/hot-sour-soup.webp",
  "/assets/food/dessert/sesame-ball.jpg":
    "/assets/food/dessert/sesame-ball.webp",
  "/assets/lunch/build-your-own-poster.jpg":
    "/assets/lunch/build-your-own-poster.webp",
  "/assets/lunch/byo-classic.jpg": "/assets/lunch/byo-classic.webp",
  "/assets/lunch/byo-deluxe.jpg": "/assets/lunch/byo-deluxe.webp",
  "/assets/lunch/byo-ultimate.jpg": "/assets/lunch/byo-ultimate.webp",
  "/assets/stores/times-square.jpg": "/assets/stores/times-square.webp",
  "/assets/stores/herald-square.jpg": "/assets/stores/herald-square.webp",
  "/assets/stores/chelsea.jpg": "/assets/stores/chelsea.webp",
  "/assets/stores/midtown-east.jpg": "/assets/stores/midtown-east.webp",
  "/assets/stores/upper-east-side.jpg": "/assets/stores/upper-east-side.webp",
};

export const HERO_LCP_IMAGE = "/assets/story/handmade-dumplings-craft.webp";
export const HERO_LCP_SRCSET =
  "/assets/story/handmade-dumplings-craft-800.webp 800w, /assets/story/handmade-dumplings-craft.webp 1600w";

export function toOptimizedImageUrl(src?: string): string {
  if (!src) return "";
  return OPTIMIZED_WEBP_MAP[src] || src;
}
