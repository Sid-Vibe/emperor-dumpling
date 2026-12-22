import Link from "next/link";

interface StandardTrayItem {
  name: string;
  zh: string;
  half: string;
  full: string;
  spicy?: 1 | 2 | 3;
}

interface DumplingTrayItem {
  name: string;
  zh: string;
  halfSteamed: string;
  halfPanFried: string;
  fullSteamed: string;
  fullPanFried: string;
  spicy?: 1 | 2 | 3;
}

const HOUSE_SPECIAL_ITEMS: StandardTrayItem[] = [
  { name: "Mala Chicken", zh: "麻辣鸡肉", half: "$101", full: "$195", spicy: 3 },
  { name: "Mongolian Beef", zh: "蒙古牛", half: "$101", full: "$198", spicy: 2 },
  { name: "Green Pepper Steak", zh: "青椒牛", half: "$101", full: "$198" },
  { name: "Chicken Broccoli", zh: "芥兰鸡", half: "$90", full: "$193" },
  {
    name: "Baby Shrimp w. Hot pepper Peanuts",
    zh: "宫保虾",
    half: "$94",
    full: "$210",
    spicy: 1,
  },
  { name: "Chicken Teriyaki", zh: "日式铁板鸡", half: "$92", full: "$193" },
  { name: "Salmon Teriyaki", zh: "日式三文鱼", half: "$109", full: "$228" },
  { name: "Fried Chicken Wing", zh: "炸鸡翅", half: "$69", full: "$127" },
  { name: "Pork Spare Ribs", zh: "排骨", half: "$83", full: "$168" },
  { name: "Beef Broccoli", zh: "芥兰牛", half: "$101", full: "$198" },
  { name: "Shrimp Broccoli", zh: "芥兰虾", half: "$101", full: "$228" },
  {
    name: "General Tso’s Chicken",
    zh: "左宗鸡",
    half: "$101",
    full: "$195",
    spicy: 1,
  },
  { name: "Orange Chicken", zh: "陈皮鸡", half: "$101", full: "$195" },
  { name: "Orange Beef", zh: "陈皮牛", half: "$101", full: "$198" },
  { name: "Roast Duck", zh: "烧鸭", half: "$104", full: "$198" },
  { name: "Roast Pork", zh: "叉烧", half: "$98", full: "$195" },
  { name: "Sweet & Sour Chicken", zh: "酸甜鸡", half: "$101", full: "$195" },
];

const ENTREES_ITEMS: StandardTrayItem[] = [
  { name: "Sesame Chicken", zh: "芝麻鸡", half: "$101", full: "$195" },
  {
    name: "Mapo Tofu with Minced Beef",
    zh: "麻婆豆腐牛肉末",
    half: "$101",
    full: "$198",
  },
];

const APPETIZER_ITEMS: StandardTrayItem[] = [
  { name: "Spring Roll", zh: "炸春卷", half: "$41", full: "$90" },
  { name: "Edamame", zh: "毛豆", half: "$45", full: "$90" },
  { name: "Roast Pork Bun", zh: "叉烧包", half: "$64", full: "$121" },
  {
    name: "Crystal Shrimp Dumpling (Hak Kow)",
    zh: "水晶虾饺",
    half: "$64",
    full: "$121",
  },
  {
    name: "Steam Pork Shrimp (Pork Sui Mai)",
    zh: "猪肉烧卖",
    half: "$64",
    full: "$121",
  },
  { name: "Pork & Bok Choy Bun", zh: "菜肉包", half: "$64", full: "$121" },
];

const SOUP_ITEMS: StandardTrayItem[] = [
  { name: "Miso Soup", zh: "日式味噌汤", half: "$41", full: "$90" },
  { name: "Egg Drop Soup", zh: "蛋花汤", half: "$46", full: "$92" },
  {
    name: "Hot & Sour Chicken w. Black Mushroom Soup",
    zh: "酸辣汤",
    half: "$46",
    full: "$92",
  },
];

const DUMPLING_ITEMS: DumplingTrayItem[] = [
  {
    name: "Pork and Chives",
    zh: "韭菜猪肉饺子",
    halfSteamed: "$89",
    halfPanFried: "$96",
    fullSteamed: "$152",
    fullPanFried: "$164",
  },
  {
    name: "Chicken Dumpling",
    zh: "鸡肉饺子",
    halfSteamed: "$89",
    halfPanFried: "$96",
    fullSteamed: "$152",
    fullPanFried: "$164",
  },
  {
    name: "Shrimp Dumpling",
    zh: "虾肉饺子",
    halfSteamed: "$101",
    halfPanFried: "$108",
    fullSteamed: "$190",
    fullPanFried: "$201",
  },
  {
    name: "Spices Beef Dumpling",
    zh: "辣牛肉饺子",
    halfSteamed: "$101",
    halfPanFried: "$108",
    fullSteamed: "$190",
    fullPanFried: "$201",
    spicy: 1,
  },
  {
    name: "Vegetarian Dumpling",
    zh: "蔬菜饺子",
    halfSteamed: "$101",
    halfPanFried: "$108",
    fullSteamed: "$183",
    fullPanFried: "$194",
  },
  {
    name: "House Shrimp Pork Mushrooms",
    zh: "三鲜饺子",
    halfSteamed: "$101",
    halfPanFried: "$108",
    fullSteamed: "$190",
    fullPanFried: "$201",
  },
];

const RICE_ITEMS: StandardTrayItem[] = [
  { name: "White Rice", zh: "白饭", half: "$30", full: "$50" },
  { name: "Plain Fried Rice", zh: "炒饭", half: "$94", full: "$179" },
  { name: "Vegetable Fried Rice", zh: "蔬菜炒饭", half: "$94", full: "$179" },
  { name: "Chicken Fried Rice", zh: "鸡炒饭", half: "$94", full: "$179" },
  { name: "Beef Fried Rice", zh: "牛炒饭", half: "$101", full: "$179" },
  { name: "Shrimp Fried Rice", zh: "虾炒饭", half: "$101", full: "$179" },
  { name: "House Fried Rice", zh: "特色炒饭", half: "$101", full: "$185" },
];

const NOODLE_ITEMS: StandardTrayItem[] = [
  {
    name: "Vegetable Lo Mein / Rice Noodle",
    zh: "蔬菜炒面 / 炒米粉",
    half: "$94",
    full: "$179",
  },
  {
    name: "Chicken Lo Mein / Rice Noodle",
    zh: "鸡肉炒面 / 炒米粉",
    half: "$94",
    full: "$179",
  },
  {
    name: "Beef Lo Mein / Rice Noodle",
    zh: "牛肉炒面 / 炒米粉",
    half: "$101",
    full: "$190",
  },
  {
    name: "Shrimp Lo Mein / Rice Noodle",
    zh: "虾炒面 / 炒米粉",
    half: "$101",
    full: "$190",
  },
  {
    name: "House Lo Mein / Rice Noodle",
    zh: "特色炒面 / 炒米粉",
    half: "$101",
    full: "$190",
  },
];

const DESSERT_ITEMS: StandardTrayItem[] = [
  { name: "Sesame Ball", zh: "芝麻球", half: "$76", full: "$138" },
  { name: "New York Cheesecake", zh: "纽约芝士蛋糕", half: "$76", full: "$138" },
  { name: "Pumpkin Cake", zh: "南瓜饼", half: "$76", full: "$138" },
  { name: "Mix Fresh Fruits", zh: "新鲜水果拼盘", half: "$76", full: "$152" },
];

function ChiliIcon() {
  return (
    <svg
      viewBox="0 0 36 20"
      width="18"
      height="10"
      aria-hidden="true"
      className="ml-0.5 inline-block align-middle"
    >
      <path
        d="M1 18.5C9 17 12 7 21 4.5c4-1 8 .5 8.5 3.5.6 4-5 7-11 9C12 19 5 19.5 1 18.5z"
        fill="#A31B1B"
      />
      <path
        d="M27 5.5C29 4 30 2.5 33.5 1.5"
        stroke="#A31B1B"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SpicyBadge({ level }: { level?: 1 | 2 | 3 }) {
  if (!level) return null;
  return (
    <span
      role="img"
      aria-label={`Spicy, level ${level} of 3`}
      className="ml-1 inline-flex items-center whitespace-nowrap align-middle"
    >
      {Array.from({ length: level }).map((_, i) => (
        <ChiliIcon key={i} />
      ))}
    </span>
  );
}

function StandardTrayCard({
  title,
  zh,
  note,
  items,
}: {
  title: string;
  zh: string;
  note?: string;
  items: StandardTrayItem[];
}) {
  return (
    <div className="rounded-xl border border-[#E4DBCD] bg-white p-5 sm:p-6">
      <h3 className="flex items-baseline justify-between gap-3 font-serif-display text-[26px] font-semibold leading-tight text-[#8B1E1E]">
        <span>{title}</span>
        <span
          lang="zh-Hans"
          className="shrink-0 font-sans text-base font-medium text-[#8B1E1E]"
        >
          {zh}
        </span>
      </h3>
      {note && <p className="mt-1.5 text-[13px] text-[#57534E]">{note}</p>}
      <table className="mt-3 w-full border-collapse text-[15px]">
        <thead>
          <tr>
            <th
              scope="col"
              className="border-b border-[#8B1E1E] pb-2 pr-2 text-left align-bottom text-xs font-semibold leading-snug text-[#57534E]"
            >
              Item
            </th>
            <th
              scope="col"
              className="whitespace-nowrap border-b border-[#8B1E1E] pb-2 pl-3.5 text-right align-bottom text-xs font-semibold leading-snug text-[#57534E] tabular-nums"
            >
              Half Tray
            </th>
            <th
              scope="col"
              className="whitespace-nowrap border-b border-[#8B1E1E] pb-2 pl-3.5 text-right align-bottom text-xs font-semibold leading-snug text-[#57534E] tabular-nums"
            >
              Full Tray
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            const borderClass = isLast
              ? "pb-0 pt-2.5"
              : "border-b border-[#EFE8DC] py-2.5";
            return (
              <tr key={item.name}>
                <th
                  scope="row"
                  className={`${borderClass} text-left align-top font-medium text-[#1C1917]`}
                >
                  <span>{item.name}</span>
                  <SpicyBadge level={item.spicy} />
                  <span
                    lang="zh-Hans"
                    className="block font-sans text-[13px] font-normal text-[#6B645D]"
                  >
                    {item.zh}
                  </span>
                </th>
                <td
                  className={`${borderClass} whitespace-nowrap pl-3.5 text-right align-top font-semibold text-[#1C1917] tabular-nums`}
                >
                  {item.half}
                </td>
                <td
                  className={`${borderClass} whitespace-nowrap pl-3.5 text-right align-top font-semibold text-[#1C1917] tabular-nums`}
                >
                  {item.full}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function CateringMenuSection() {
  return (
    <section
      id="catering-menu"
      className="scroll-mt-24 border-b border-[#E4DBCD] bg-[#FAF7F2] py-12 sm:py-16"
    >
      <div className="editorial-container">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
          Catering trays · Half &amp; full
        </p>
        <h2 className="mt-2 font-serif-display text-3xl font-semibold leading-tight text-[#1C1917] sm:text-4xl">
          Catering Menu &amp; Prices
        </h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#57534E]">
          Catering trays only. Please order at least 24 hours in advance. For
          individual meals, see our{" "}
          <Link
            href="/menu"
            className="font-semibold text-[#A31B1B] underline hover:text-[#7A1818]"
          >
            regular menu
          </Link>
          .
        </p>

        <div className="my-8 grid items-start gap-6 lg:grid-cols-2">
          {/* Left Column */}
          <div className="min-w-0 space-y-6">
            <StandardTrayCard
              title="House Special"
              zh="本店特菜"
              note="Half tray serves 6-8 people. Full tray serves 12-14 people. House Special items do not include rice."
              items={HOUSE_SPECIAL_ITEMS}
            />
            <StandardTrayCard
              title="Entrées"
              zh="主菜"
              items={ENTREES_ITEMS}
            />
            <StandardTrayCard
              title="Appetizers"
              zh="开胃菜"
              items={APPETIZER_ITEMS}
            />
            <StandardTrayCard title="Soups" zh="汤" items={SOUP_ITEMS} />
          </div>

          {/* Right Column */}
          <div className="min-w-0 space-y-6">
            {/* Dumplings (4 price columns) */}
            <div className="rounded-xl border border-[#E4DBCD] bg-white p-5 sm:p-6">
              <h3 className="flex items-baseline justify-between gap-3 font-serif-display text-[26px] font-semibold leading-tight text-[#8B1E1E]">
                <span>Dumplings</span>
                <span
                  lang="zh-Hans"
                  className="shrink-0 font-sans text-base font-medium text-[#8B1E1E]"
                >
                  帝皇饺子
                </span>
              </h3>
              <p className="mt-1.5 text-[13px] text-[#57534E]">
                Half tray: 50 pcs. Full tray: 100 pcs. Each dumpling weighs
                about 30-33 grams.
              </p>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-sm sm:text-[15px]">
                  <thead>
                    <tr>
                      <th
                        scope="col"
                        className="border-b border-[#8B1E1E] pb-2 pr-2 text-left align-bottom text-[11px] font-semibold leading-snug text-[#57534E] sm:text-xs"
                      >
                        Item
                      </th>
                      <th
                        scope="col"
                        className="border-b border-[#8B1E1E] pb-2 pl-2 text-right align-bottom text-[11px] font-semibold leading-snug text-[#57534E] tabular-nums sm:whitespace-nowrap sm:pl-3.5 sm:text-xs"
                      >
                        Half
                        <br />
                        Steamed
                      </th>
                      <th
                        scope="col"
                        className="border-b border-[#8B1E1E] pb-2 pl-2 text-right align-bottom text-[11px] font-semibold leading-snug text-[#57534E] tabular-nums sm:whitespace-nowrap sm:pl-3.5 sm:text-xs"
                      >
                        Half
                        <br />
                        Pan-Fried
                      </th>
                      <th
                        scope="col"
                        className="border-b border-[#8B1E1E] pb-2 pl-2 text-right align-bottom text-[11px] font-semibold leading-snug text-[#57534E] tabular-nums sm:whitespace-nowrap sm:pl-3.5 sm:text-xs"
                      >
                        Full
                        <br />
                        Steamed
                      </th>
                      <th
                        scope="col"
                        className="border-b border-[#8B1E1E] pb-2 pl-2 text-right align-bottom text-[11px] font-semibold leading-snug text-[#57534E] tabular-nums sm:whitespace-nowrap sm:pl-3.5 sm:text-xs"
                      >
                        Full
                        <br />
                        Pan-Fried
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {DUMPLING_ITEMS.map((item, idx) => {
                      const isLast = idx === DUMPLING_ITEMS.length - 1;
                      const borderClass = isLast
                        ? "pb-0 pt-2.5"
                        : "border-b border-[#EFE8DC] py-2.5";
                      return (
                        <tr key={item.name}>
                          <th
                            scope="row"
                            className={`${borderClass} text-left align-top font-medium text-[#1C1917]`}
                          >
                            <span>{item.name}</span>
                            <SpicyBadge level={item.spicy} />
                            <span
                              lang="zh-Hans"
                              className="block font-sans text-[13px] font-normal text-[#6B645D]"
                            >
                              {item.zh}
                            </span>
                          </th>
                          <td
                            className={`${borderClass} whitespace-nowrap pl-2 text-right align-top font-semibold text-[#1C1917] tabular-nums sm:pl-3.5`}
                          >
                            {item.halfSteamed}
                          </td>
                          <td
                            className={`${borderClass} whitespace-nowrap pl-2 text-right align-top font-semibold text-[#1C1917] tabular-nums sm:pl-3.5`}
                          >
                            {item.halfPanFried}
                          </td>
                          <td
                            className={`${borderClass} whitespace-nowrap pl-2 text-right align-top font-semibold text-[#1C1917] tabular-nums sm:pl-3.5`}
                          >
                            {item.fullSteamed}
                          </td>
                          <td
                            className={`${borderClass} whitespace-nowrap pl-2 text-right align-top font-semibold text-[#1C1917] tabular-nums sm:pl-3.5`}
                          >
                            {item.fullPanFried}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <StandardTrayCard title="Rice" zh="饭" items={RICE_ITEMS} />
            <StandardTrayCard title="Noodles" zh="面类" items={NOODLE_ITEMS} />
            <StandardTrayCard title="Dessert" zh="甜品" items={DESSERT_ITEMS} />
          </div>
        </div>

        <div className="max-w-3xl space-y-1.5 text-[13px] text-[#57534E]">
          <p>Prices are subject to change by management.</p>
          <p>
            Please be aware that our food may contain or come into contact with
            common allergens, such as dairy, eggs, wheat, soybeans, tree nuts,
            peanuts, fish or shellfish.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="/Emperor-Dumpling-Catering-Menu.pdf"
            download="Emperor-Dumpling-Catering-Menu.pdf"
            className="focus-ring inline-flex w-full items-center justify-center rounded-lg border border-[#A31B1B] bg-[#A31B1B] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#7A1818] sm:w-auto"
          >
            Download Menu (PDF)
          </a>
          <a
            href="#inquiry-form"
            className="focus-ring inline-flex w-full items-center justify-center rounded-lg border border-[#1C1917] bg-white px-6 py-3.5 text-sm font-semibold text-[#1C1917] transition hover:bg-[#F2EBE0] sm:w-auto"
          >
            Request Catering Quote
          </a>
        </div>
      </div>
    </section>
  );
}
