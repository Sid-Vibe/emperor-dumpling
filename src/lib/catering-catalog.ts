import type { CateringMenuItem, CateringOrderConfig } from "./types";

export const DEFAULT_CATERING_ORDER_CONFIG: CateringOrderConfig = {
  enabled: true,
  leadTimeHours: 3,
  pickupLeadTimeHours: 2,
  minOrderAmount: 100,
  deliveryMinOrder: 100,
  deliveryFeeType: "percent",
  deliveryFeePercent: 10,
  deliveryFee: 30,
  deliveryRadiusMiles: 5,
  taxRatePercent: 8.875,
  enableTipping: true,
  notificationEmail1: "fredc280@gmail.com",
  notificationEmail2: "diwash.karki017@gmail.com",
  cancellationPolicy:
    "Cancellation and refund policy to be finalized by store management. Contact the storefront directly for order adjustments or refund requests.",
  privateEventPackages: [
    {
      id: "pe-deposit-250",
      name: "8th Ave 2nd Floor Private Event Deposit",
      description:
        "Refundable reservation deposit applied toward your private party food & beverage bill at 688 8th Avenue.",
      price: 250,
      isDeposit: true,
    },
    {
      id: "pe-package-1000",
      name: "8th Ave Private Dining Minimum Package (Up to 30 Guests)",
      description:
        "Full 2nd-floor private event reservation with curated Housemade Dumplings, dim sum platters, noodles, and rice trays.",
      price: 1000,
      isDeposit: false,
    },
  ],
};

function trayItem(
  id: string,
  category: string,
  name: string,
  zhName: string,
  description: string,
  imageUrl: string,
  basePrice: number,
  sortOrder: number,
  options: Array<{ label: string; priceDelta: number }> = [
    { label: "Half Tray (6–8 People)", priceDelta: 0 },
  ]
): CateringMenuItem {
  return {
    id,
    category,
    name,
    zhName,
    description,
    imageUrl,
    basePrice,
    options,
    visible: true,
    sortOrder,
  };
}

export const INITIAL_CATERING_MENU_ITEMS: CateringMenuItem[] = [
  // 1. Emperor Dumpling Steam or Pan Fried
  trayItem(
    "cat-item-pork-chives",
    "Emperor Dumpling Steam or Pan Fried",
    "Pork and Chives",
    "韭菜猪肉饺子",
    "Juicy pork and fresh chives wrapped in a delicate dumpling skin.",
    "/assets/food/dumpling/pork-and-chives.jpg",
    78.0,
    1,
    [
      { label: "Steamed · Catering Tray", priceDelta: 0 },
      { label: "Pan-Fried · Catering Tray", priceDelta: 0 },
    ]
  ),
  trayItem(
    "cat-item-chicken-dumpling",
    "Emperor Dumpling Steam or Pan Fried",
    "Chicken Dumpling",
    "鸡肉饺子",
    "Flavorful chicken, mushrooms, and fresh vegetables wrapped in a handcrafted dumpling.",
    "/assets/food/dumpling/chicken-dumpling.jpg",
    78.0,
    2,
    [
      { label: "Steamed · Catering Tray", priceDelta: 0 },
      { label: "Pan-Fried · Catering Tray", priceDelta: 0 },
    ]
  ),
  trayItem(
    "cat-item-shrimp-dumpling",
    "Emperor Dumpling Steam or Pan Fried",
    "Shrimp Dumpling",
    "虾肉饺子",
    "Delicate handcrafted dumplings filled with juicy, seasoned shrimp.",
    "/assets/food/dumpling/shrimp-dumpling.jpg",
    88.0,
    3,
    [
      { label: "Steamed · Catering Tray", priceDelta: 0 },
      { label: "Pan-Fried · Catering Tray", priceDelta: 0 },
    ]
  ),
  trayItem(
    "cat-item-spicy-beef-dumpling",
    "Emperor Dumpling Steam or Pan Fried",
    "Spicy Beef Dumpling",
    "辣牛肉饺子",
    "Seasoned beef blended with vegetables and spices, wrapped in a delicate dumpling skin.",
    "/assets/food/dumpling/spices-beef-dumpling.jpg",
    88.0,
    4,
    [
      { label: "Steamed · Catering Tray", priceDelta: 0 },
      { label: "Pan-Fried · Catering Tray", priceDelta: 0 },
    ]
  ),
  trayItem(
    "cat-item-veg-dumpling",
    "Emperor Dumpling Steam or Pan Fried",
    "Vegetarian Dumpling",
    "蔬菜饺子",
    "A wholesome mix of glass noodles, cabbage, mushrooms, and fresh vegetables.",
    "/assets/food/dumpling/vegetarian-dumpling.jpg",
    88.0,
    5,
    [
      { label: "Steamed · Catering Tray", priceDelta: 0 },
      { label: "Pan-Fried · Catering Tray", priceDelta: 0 },
    ]
  ),
  trayItem(
    "cat-item-house-shrimp-pork",
    "Emperor Dumpling Steam or Pan Fried",
    "House Shrimp Pork Mushrooms",
    "三鲜饺子",
    "Our signature house dumpling featuring shrimp, pork, mushrooms, corn, and fresh vegetables.",
    "/assets/food/dumpling/house-shrimp-pork-mushrooms-dumpling.jpg",
    88.0,
    6,
    [
      { label: "Steamed · Catering Tray", priceDelta: 0 },
      { label: "Pan-Fried · Catering Tray", priceDelta: 0 },
    ]
  ),
  trayItem(
    "cat-item-pork-bok-choy",
    "Emperor Dumpling Steam or Pan Fried",
    "Pork and Bok Choy Dumpling",
    "白菜猪肉饺子",
    "Savory pork and tender bok choy wrapped in our signature dumpling wrapper.",
    "/assets/food/dumpling/pork-and-bok-choy.jpg",
    85.0,
    7,
    [
      { label: "Steamed · Catering Tray", priceDelta: 0 },
      { label: "Pan-Fried · Catering Tray", priceDelta: 0 },
    ]
  ),

  // 2. Dim Sum
  trayItem(
    "cat-item-crystal-shrimp",
    "Dim Sum",
    "Crystal Shrimp Dumpling (Hak Kow)",
    "水晶虾饺",
    "A Cantonese dim sum classic featuring a delicate, translucent wrapper filled with juicy, seasoned shrimp.",
    "/assets/food/dim-sum/crystal-shrimp-dumpling.jpg",
    55.0,
    8
  ),
  trayItem(
    "cat-item-siu-mai",
    "Dim Sum",
    "Steamed Pork Sui Mai",
    "猪肉烧卖",
    "Traditional open-faced dumplings filled with a savory blend of pork and shrimp.",
    "/assets/food/dim-sum/pork-shrimp-sul-mal-4-pieces.jpg",
    55.0,
    9
  ),
  trayItem(
    "cat-item-roast-pork-bun",
    "Dim Sum",
    "Roast Pork Bun",
    "叉烧包",
    "Soft, fluffy steamed buns filled with sweet and savory Cantonese-style roast pork.",
    "/assets/food/dim-sum/roast-pork-bun.jpg",
    55.0,
    10
  ),
  trayItem(
    "cat-item-spring-roll",
    "Dim Sum",
    "Spring Roll",
    "炸春卷",
    "Crispy golden rolls filled with a fresh mix of seasoned vegetables.",
    "/assets/food/dim-sum/spring-roll.jpg",
    39.0,
    11
  ),
  trayItem(
    "cat-item-pork-bok-choy-bun",
    "Dim Sum",
    "Pork and Bok Choy Bun",
    "猪肉白菜包",
    "Soft steamed buns filled with seasoned pork and tender bok choy.",
    "/assets/food/dim-sum/bok-choy-pork-bun.jpg",
    55.0,
    12
  ),

  // 3. Emperor Fried Rice
  trayItem(
    "cat-item-chicken-fr",
    "Emperor Fried Rice",
    "Chicken Fried Rice",
    "鸡肉炒饭",
    "Classic fried rice with chicken, egg, peas, carrots, onions, and scallions.",
    "/assets/food/fried-rice/chicken-fried-rice.jpg",
    82.0,
    13,
    [
      { label: "Half Tray (6–8 People)", priceDelta: 0 },
      { label: "Full Tray (12–14 People)", priceDelta: 73.0 },
    ]
  ),
  trayItem(
    "cat-item-beef-fr",
    "Emperor Fried Rice",
    "Beef Fried Rice",
    "牛肉炒饭",
    "Fried rice with tender beef, egg, peas, carrots, onions, and scallions.",
    "/assets/food/fried-rice/beef-fried-rice.jpg",
    88.0,
    14
  ),
  trayItem(
    "cat-item-shrimp-fr",
    "Emperor Fried Rice",
    "Shrimp Fried Rice",
    "鲜虾炒饭",
    "Fried rice with shrimp, egg, peas, carrots, onions, and scallions.",
    "/assets/food/fried-rice/shrimp-fried-rice.jpg",
    88.0,
    15
  ),
  trayItem(
    "cat-item-veg-fr",
    "Emperor Fried Rice",
    "Vegetable Fried Rice",
    "蔬菜炒饭",
    "Fried rice with broccoli, bok choy, egg, peas, carrots, onions, and scallions.",
    "/assets/food/fried-rice/vegetable-fried-rice.jpg",
    82.0,
    16
  ),
  trayItem(
    "cat-item-house-fr",
    "Emperor Fried Rice",
    "House Fried Rice",
    "特色炒饭",
    "Our signature fried rice with beef, shrimp, chicken, egg, peas, carrots, and scallions.",
    "/assets/food/fried-rice/house-fried-rice.jpg",
    88.0,
    17
  ),
  trayItem(
    "cat-item-steamed-rice",
    "Emperor Fried Rice",
    "Steamed Rice",
    "蒸饭",
    "Steamed white rice catering tray.",
    "/assets/food/fried-rice/plain-fried-rice.jpg",
    30.0,
    18
  ),

  // 4. Emperor Pan Fried Lo Mein or Rice Noodle
  trayItem(
    "cat-item-chicken-lomein",
    "Emperor Pan Fried Lo Mein or Rice Noodle",
    "Chicken Lo Mein",
    "鸡肉炒面/炒米面",
    "Pan-fried lo mein noodles with chicken and fresh vegetables.",
    "/assets/food/lo-mein-noodle/chicken-pan-fried-lo-mein-noodle.jpg",
    82.0,
    19
  ),
  trayItem(
    "cat-item-beef-lomein",
    "Emperor Pan Fried Lo Mein or Rice Noodle",
    "Beef Lo Mein",
    "牛肉炒面/炒米面",
    "Pan-fried lo mein noodles with tender beef and fresh vegetables.",
    "/assets/food/lo-mein-noodle/beef-pan-fried-lo-mein-noodle.jpg",
    88.0,
    20
  ),
  trayItem(
    "cat-item-shrimp-lomein",
    "Emperor Pan Fried Lo Mein or Rice Noodle",
    "Shrimp Lo Mein",
    "鲜虾炒面/炒米面",
    "Pan-fried lo mein or rice noodles with shrimp and fresh vegetables.",
    "/assets/food/lo-mein-noodle/shrimp-pan-fried-lo-mein-noodle.jpg",
    88.0,
    21
  ),
  trayItem(
    "cat-item-veg-lomein",
    "Emperor Pan Fried Lo Mein or Rice Noodle",
    "Vegetable Lo Mein",
    "蔬菜炒面/炒米面",
    "Pan-fried lo mein noodles with bok choy, broccoli, and assorted fresh vegetables.",
    "/assets/food/lo-mein-noodle/vegetable-pan-fried-lo-mein-noodle.jpg",
    82.0,
    22
  ),
  trayItem(
    "cat-item-house-lomein",
    "Emperor Pan Fried Lo Mein or Rice Noodle",
    "House Lo Mein",
    "特色炒面/炒米面",
    "Pan-fried lo mein noodles with beef, chicken, shrimp, and fresh vegetables.",
    "/assets/food/lo-mein-noodle/house-pan-fried-lo-mein.jpg",
    88.0,
    23
  ),

  // 5. House Special
  trayItem(
    "cat-item-mongolian-beef",
    "House Special",
    "Mongolian Beef",
    "蒙古牛",
    "Tender sliced beef stir-fried with onions, red peppers, and scallions in a rich, spicy savory sauce.",
    "/assets/food/main-menu/mongolian-beef-over-rice.jpg",
    88.0,
    24
  ),
  trayItem(
    "cat-item-pepper-steak",
    "House Special",
    "Green Pepper Steak",
    "青椒牛",
    "Tender beef stir-fried with green bell peppers and onions in a savory sauce.",
    "/assets/food/main-menu/green-pepper-steak-over-rice.jpg",
    88.0,
    25
  ),
  trayItem(
    "cat-item-chicken-broccoli",
    "House Special",
    "Chicken Broccoli",
    "芥兰鸡",
    "Tender chicken and fresh broccoli cooked in a savory brown sauce.",
    "/assets/food/main-menu/chicken-broccoli-over-rice.jpg",
    78.0,
    26
  ),
  trayItem(
    "cat-item-baby-shrimp",
    "House Special",
    "Baby Shrimp with Hot Pepper Peanuts",
    "宫保虾",
    "Tender baby shrimp stir-fried with hot peppers and peanuts.",
    "/assets/food/main-menu/baby-shrimp-w-hot-pepper-peanuts-over-rice.jpg",
    82.0,
    27
  ),
  trayItem(
    "cat-item-chicken-teriyaki",
    "House Special",
    "Chicken Teriyaki",
    "日式铁板鸡",
    "Grilled chicken glazed with a sweet and savory teriyaki sauce.",
    "/assets/food/main-menu/chicken-teriyaki-over-rice.jpg",
    80.0,
    28
  ),
  trayItem(
    "cat-item-salmon-teriyaki",
    "House Special",
    "Salmon Teriyaki",
    "日式三文鱼",
    "Grilled salmon glazed with a sweet and savory teriyaki sauce.",
    "/assets/food/main-menu/salmon-teriyaki-over-rice.jpg",
    95.0,
    29
  ),
  trayItem(
    "cat-item-fried-wings",
    "House Special",
    "Fried Chicken Wing",
    "炸鸡翅",
    "Crispy, golden-fried chicken wings.",
    "/assets/food/main-menu/fried-chicken-wings.jpg",
    60.0,
    30
  ),
  trayItem(
    "cat-item-pork-ribs",
    "House Special",
    "Pork Spare Ribs",
    "排骨",
    "Tender pork ribs with soft bones cooked in a savory house sauce.",
    "/assets/food/main-menu/pork-ribs-over-rice.jpg",
    72.0,
    31
  ),
  trayItem(
    "cat-item-beef-broccoli",
    "House Special",
    "Beef Broccoli",
    "芥兰牛",
    "Tender sliced beef and fresh broccoli cooked in a savory brown sauce.",
    "/assets/food/main-menu/beef-broccoli-over-rice.jpg",
    88.0,
    32
  ),
  trayItem(
    "cat-item-shrimp-broccoli",
    "House Special",
    "Shrimp Broccoli",
    "芥兰虾",
    "Tender shrimp and fresh broccoli cooked in a savory brown sauce.",
    "/assets/food/main-menu/shrimp-broccoli-over-rice.jpg",
    88.0,
    33
  ),
  trayItem(
    "cat-item-general-tso",
    "House Special",
    "General Tso's Chicken",
    "左宗鸡",
    "Crispy chicken tossed in a sweet, savory, and mildly spicy sauce with broccoli.",
    "/assets/food/main-menu/general-tso-s-chicken.jpg",
    88.0,
    34
  ),
  trayItem(
    "cat-item-sesame-chicken",
    "House Special",
    "Sesame Chicken",
    "芝麻鸡",
    "Crispy chicken coated in a sweet sesame glaze and topped with toasted sesame seeds.",
    "/assets/food/main-menu/sesame-chicken-over-rice.jpg",
    88.0,
    35
  ),
  trayItem(
    "cat-item-orange-chicken",
    "House Special",
    "Orange Chicken",
    "陈皮鸡",
    "Crispy chicken coated in a sweet and citrusy orange sauce.",
    "/assets/food/main-menu/orange-chicken.jpg",
    88.0,
    36
  ),
  trayItem(
    "cat-item-mala-chicken",
    "House Special",
    "Mala Spicy Chicken",
    "麻辣鸡",
    "Tender chicken stir-fried with dried chili peppers and Sichuan peppercorns, delivering a bold and numbing spicy flavor.",
    "/assets/food/main-menu/mala-spicy-chicken-over-rice.jpg",
    88.0,
    37
  ),
  trayItem(
    "cat-item-mapo-tofu",
    "House Special",
    "Mapo Tofu",
    "麻婆豆腐",
    "Silky tofu and minced beef simmered in a bold, mildly spicy Sichuan-style sauce.",
    "/assets/food/main-menu/mapo-tofu-w-minced-beef-over-rice.jpg",
    70.0,
    38
  ),
  trayItem(
    "cat-item-orange-beef",
    "House Special",
    "Orange Beef",
    "陈皮牛",
    "Crispy beef coated in a sweet and citrusy orange sauce.",
    "/assets/food/main-menu/mongolian-beef-over-rice.jpg",
    88.0,
    39
  ),
  trayItem(
    "cat-item-roast-duck",
    "House Special",
    "Roast Duck",
    "烧鸭",
    "Succulent roast duck.",
    "/assets/food/main-menu/roast-duck-over-rice.jpg",
    90.0,
    40
  ),
  trayItem(
    "cat-item-roast-pork",
    "House Special",
    "Roast Pork",
    "叉烧",
    "Savory Cantonese-style roast pork.",
    "/assets/food/main-menu/roast-pork-over-rice.jpg",
    80.0,
    41
  ),

  // 6. Soup
  trayItem(
    "cat-item-miso-soup",
    "Soup",
    "Miso Soup",
    "日式味增汤",
    "A traditional Japanese soup made with savory fermented soybean paste, tofu, seaweed, and scallions.",
    "/assets/food/soups/miso-soup.jpg",
    35.0,
    42
  ),
  trayItem(
    "cat-item-hot-sour-soup",
    "Soup",
    "Hot and Sour Chicken with Black Mushroom",
    "酸辣汤",
    "A classic Chinese soup with chicken, mushrooms, bamboo shoots, tofu, and egg, featuring a bold balance of tangy and savory flavors.",
    "/assets/food/soups/hot-sour-soup.jpg",
    40.0,
    43
  ),
  trayItem(
    "cat-item-egg-drop-soup",
    "Soup",
    "Egg Drop Soup",
    "蛋花汤",
    "A comforting soup featuring silky ribbons of egg gently swirled into a light, seasoned soup base.",
    "/assets/food/soups/egg-drop-soup.jpg",
    40.0,
    44
  ),

  // 7. Dessert
  trayItem(
    "cat-item-mix-fruits",
    "Dessert",
    "Mix Fresh Fruits",
    "鲜水果",
    "Assorted seasonal fresh fruit catering platter.",
    "",
    66.0,
    45
  ),
  trayItem(
    "cat-item-sesame-ball",
    "Dessert",
    "Sesame Ball",
    "芝麻球",
    "Golden glutinous rice balls filled with sweet red bean paste and coated with sesame seeds.",
    "/assets/food/dessert/sesame-ball.jpg",
    66.0,
    46
  ),
  trayItem(
    "cat-item-pumpkin-cake",
    "Dessert",
    "Pumpkin Cake",
    "南瓜饼",
    "Warm, lightly crisp sweet pumpkin cakes.",
    "/assets/food/dessert/pumpkin-cake.jpg",
    68.0,
    47
  ),
];
