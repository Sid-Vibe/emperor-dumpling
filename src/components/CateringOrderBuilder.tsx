"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Clock,
  CreditCard,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import type {
  CateringMenuItem,
  CateringOrderConfig,
  LocationData,
} from "@/lib/types";
import { MediaFrame } from "./MediaFrame";

interface CartLine {
  key: string;
  itemId: string;
  name: string;
  optionLabel: string;
  unitPrice: number;
  quantity: number;
  specialRequest: string;
}

export interface StripeLocationBadge {
  locationSlug: string;
  displayName: string;
  configured: boolean;
  mode: "test" | "live" | null;
}

function formatLocalDateTimeInput(msFromNow: number): string {
  const d = new Date(Date.now() + msFromNow);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate()
  )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function CateringOrderBuilder({
  locations,
  cateringMenu,
  orderConfig,
  stripeStatuses,
  defaultLocationSlug,
  canceled,
}: {
  locations: LocationData[];
  cateringMenu: CateringMenuItem[];
  orderConfig: CateringOrderConfig;
  stripeStatuses: StripeLocationBadge[];
  defaultLocationSlug?: string;
  canceled?: boolean;
}) {
  const activeStripeFirst =
    stripeStatuses.find((s) => s.configured)?.locationSlug || "times-square";

  const [locationSlug, setLocationSlug] = useState(
    defaultLocationSlug && locations.some((l) => l.slug === defaultLocationSlug)
      ? defaultLocationSlug
      : activeStripeFirst
  );
  const [serviceType, setServiceType] = useState<"pickup" | "delivery">(
    "pickup"
  );
  const [scheduledFor, setScheduledFor] = useState(() =>
    formatLocalDateTimeInput(
      Math.max(3.5, (orderConfig.leadTimeHours || 3) + 0.5) * 3600 * 1000
    )
  );
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [cart, setCart] = useState<CartLine[]>([]);
  const [tipMode, setTipMode] = useState<"0" | "10" | "15" | "20" | "custom">(
    "15"
  );
  const [customTip, setCustomTip] = useState("0");
  const [radiusCheck, setRadiusCheck] = useState<{
    status: "idle" | "checking" | "ok" | "out";
    message: string;
  }>({ status: "idle", message: "" });

  // Modal state for adding an item with tray options
  const [modalItem, setModalItem] = useState<CateringMenuItem | null>(null);
  const [modalOptionIndex, setModalOptionIndex] = useState(0);
  const [modalQty, setModalQty] = useState(1);
  const [modalNote, setModalNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const visibleMenu = useMemo(
    () =>
      [...cateringMenu]
        .filter((i) => i.visible)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [cateringMenu]
  );

  const categories = useMemo(() => {
    const seen = new Set<string>();
    for (const item of visibleMenu) {
      seen.add(item.category);
    }
    return ["All", ...Array.from(seen)];
  }, [visibleMenu]);

  const filteredItems = useMemo(() => {
    return visibleMenu.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          (item.zhName || "").toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [visibleMenu, activeCategory, searchQuery]);

  const selectedLoc =
    locations.find((l) => l.slug === locationSlug) || locations[0];
  const selectedStripeStatus = stripeStatuses.find(
    (s) => s.locationSlug === selectedLoc.slug
  );
  const stripeEnabledForStore = Boolean(selectedStripeStatus?.configured);
  const anyStripeActive = stripeStatuses.some((s) => s.configured);

  const subtotal = useMemo(
    () =>
      Math.round(
        cart.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0) * 100
      ) / 100,
    [cart]
  );
  const deliveryFee = useMemo(() => {
    if (serviceType !== "delivery" || cart.length === 0) return 0;
    if (orderConfig.deliveryFeeType === "flat") {
      return Math.round(orderConfig.deliveryFee * 100) / 100;
    }
    return (
      Math.round(
        subtotal * ((orderConfig.deliveryFeePercent ?? 10) / 100) * 100
      ) / 100
    );
  }, [
    serviceType,
    cart.length,
    subtotal,
    orderConfig.deliveryFeeType,
    orderConfig.deliveryFee,
    orderConfig.deliveryFeePercent,
  ]);
  const taxAmount =
    Math.round(subtotal * (orderConfig.taxRatePercent / 100) * 100) / 100;
  const tipAmount = useMemo(() => {
    if (cart.length === 0 || orderConfig.enableTipping === false) return 0;
    if (tipMode === "0") return 0;
    if (tipMode === "custom") {
      return Math.max(0, Math.round((Number(customTip) || 0) * 100) / 100);
    }
    return Math.round(subtotal * (Number(tipMode) / 100) * 100) / 100;
  }, [cart.length, subtotal, tipMode, customTip, orderConfig.enableTipping]);
  const total =
    Math.round((subtotal + taxAmount + deliveryFee + tipAmount) * 100) / 100;

  const minRequired =
    serviceType === "delivery"
      ? Math.max(orderConfig.minOrderAmount, orderConfig.deliveryMinOrder)
      : orderConfig.minOrderAmount;

  const requiredLeadHours =
    serviceType === "delivery"
      ? orderConfig.leadTimeHours || 3
      : orderConfig.pickupLeadTimeHours ?? orderConfig.leadTimeHours ?? 2;

  const deliveryFeeLabel =
    orderConfig.deliveryFeeType === "flat"
      ? `$${orderConfig.deliveryFee.toFixed(2)}`
      : `${orderConfig.deliveryFeePercent ?? 10}%`;

  const verifyAddressDistance = async () => {
    if (!deliveryAddress.trim()) return;
    setRadiusCheck({
      status: "checking",
      message: "Checking delivery distance...",
    });
    try {
      const res = await fetch(
        `/api/catering/check-radius?locationSlug=${encodeURIComponent(
          selectedLoc.slug
        )}&address=${encodeURIComponent(deliveryAddress)}`
      );
      const json = (await res.json()) as {
        checked?: boolean;
        withinRadius?: boolean;
        distanceMiles?: number | null;
        maxMiles?: number;
      };
      if (
        json.checked &&
        json.distanceMiles !== null &&
        json.distanceMiles !== undefined
      ) {
        if (json.withinRadius) {
          setRadiusCheck({
            status: "ok",
            message: `${json.distanceMiles.toFixed(1)} miles from ${
              selectedLoc.name
            } (within ${json.maxMiles}-mile delivery zone)`,
          });
        } else {
          setRadiusCheck({
            status: "out",
            message: `${json.distanceMiles.toFixed(
              1
            )} miles away — outside our ${
              json.maxMiles
            }-mile delivery zone. Switch to Pickup or a closer store.`,
          });
        }
      } else {
        setRadiusCheck({
          status: "idle",
          message: `We deliver within ${
            orderConfig.deliveryRadiusMiles ?? 5
          } miles of ${selectedLoc.name}.`,
        });
      }
    } catch {
      setRadiusCheck({ status: "idle", message: "" });
    }
  };

  const openModal = (item: CateringMenuItem) => {
    setModalItem(item);
    setModalOptionIndex(0);
    setModalQty(1);
    setModalNote("");
  };

  const confirmAddToCart = () => {
    if (!modalItem) return;
    const option = modalItem.options[modalOptionIndex] ||
      modalItem.options[0] || { label: "Catering Tray", priceDelta: 0 };
    const unitPrice =
      Math.round((modalItem.basePrice + option.priceDelta) * 100) / 100;
    const key = `${modalItem.id}__${option.label}__${modalNote.trim()}`;

    setCart((prev) => {
      const idx = prev.findIndex((p) => p.key === key);
      if (idx >= 0) {
        return prev.map((p, i) =>
          i === idx ? { ...p, quantity: p.quantity + modalQty } : p
        );
      }
      return [
        ...prev,
        {
          key,
          itemId: modalItem.id,
          name: modalItem.name,
          optionLabel: option.label,
          unitPrice,
          quantity: modalQty,
          specialRequest: modalNote.trim(),
        },
      ];
    });
    setModalItem(null);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (cart.length === 0) {
      setErrorMsg("Please add at least one catering tray to your order.");
      return;
    }
    if (minRequired > 0 && subtotal < minRequired) {
      setErrorMsg(
        `Minimum catering order subtotal for ${serviceType} is $${minRequired.toFixed(
          2
        )}.`
      );
      return;
    }
    const leadMs = requiredLeadHours * 3600 * 1000;
    if (Date.parse(scheduledFor) < Date.now() + leadMs - 120_000) {
      setErrorMsg(
        `${
          serviceType === "delivery" ? "Delivery" : "Pickup"
        } requires at least ${requiredLeadHours} hours advance notice.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/catering/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationSlug: selectedLoc.slug,
          serviceType,
          scheduledFor,
          deliveryAddress,
          deliveryInstructions,
          customerName,
          companyName,
          customerEmail,
          customerPhone,
          tipAmount,
          items: cart.map((c) => ({
            itemId: c.itemId,
            optionLabel: c.optionLabel,
            quantity: c.quantity,
            specialRequest: c.specialRequest,
          })),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        checkoutUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.checkoutUrl) {
        setErrorMsg(data.error || "Could not start Stripe checkout.");
        return;
      }
      window.location.href = data.checkoutUrl;
    } catch {
      setErrorMsg("Network error while connecting to checkout.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!orderConfig.enabled || visibleMenu.length === 0) {
    return null;
  }

  return (
    <section
      id="catering-order-builder"
      className="border-b border-[#E4DBCD] bg-[#FAF7F2] py-16 lg:py-20"
    >
      <div className="editorial-container">
        {/* Section Heading & 3-Hour Notice */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#D8CFC0] pb-6 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8B1E1E]/25 bg-[#FAF3E3] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#8B1E1E]">
              <Clock className="h-3.5 w-3.5" />
              {minRequired > 0 ? `$${minRequired.toFixed(0)} Minimum · ` : ""}
              {orderConfig.leadTimeHours || 3}-Hr Delivery Notice ·{" "}
              {orderConfig.deliveryRadiusMiles ?? 5}-Mile Zone
            </div>
            <h2 className="mt-3 font-serif-display text-3xl font-semibold text-[#1C1917] sm:text-4xl">
              Order Catering Trays Online
            </h2>
            <p className="mt-1 text-sm text-[#57534E]">
              Choose your storefront, pickup or delivery, and tray quantities.
              Paid securely via Stripe with instant dual-email confirmation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setServiceType("pickup")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
                serviceType === "pickup"
                  ? "bg-[#1C1917] text-white"
                  : "border border-[#D8CFC0] bg-white text-[#44403C]"
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Store Pickup
            </button>
            <button
              type="button"
              onClick={() => setServiceType("delivery")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
                serviceType === "delivery"
                  ? "bg-[#1C1917] text-white"
                  : "border border-[#D8CFC0] bg-white text-[#44403C]"
              }`}
            >
              <Truck className="h-3.5 w-3.5" />
              Delivery ({deliveryFeeLabel})
            </button>
          </div>
        </div>

        {canceled && (
          <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-[#B88E44]/50 bg-[#FAF3E3] p-4 text-sm text-[#7C591A]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            Payment was cancelled before completion — your catering trays are
            still saved here whenever you are ready to check out.
          </div>
        )}

        {/* Store Selection Bar */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {locations.map((loc) => {
            const st = stripeStatuses.find((s) => s.locationSlug === loc.slug);
            const active = loc.slug === selectedLoc.slug;
            return (
              <button
                key={loc.slug}
                type="button"
                onClick={() => setLocationSlug(loc.slug)}
                className={`rounded-xl border p-3.5 text-left transition ${
                  active
                    ? "border-[#8B1E1E] bg-white shadow-sm ring-1 ring-[#8B1E1E]"
                    : "border-[#E4DBCD] bg-white/75 hover:border-[#1C1917]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-[#1C1917]">{loc.name}</p>
                  {anyStripeActive &&
                    (st?.configured ? (
                      <span className="rounded bg-[#EFF7F2] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#1D4730]">
                        Online Checkout
                      </span>
                    ) : (
                      <span className="rounded bg-[#F2EBE0] px-1.5 py-0.5 text-[10px] font-medium text-[#78716C]">
                        Request Quote
                      </span>
                    ))}
                </div>
                <p className="mt-0.5 truncate text-xs text-[#57534E]">
                  {loc.address}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Left: Catering Tray Menu Catalog */}
          <div className="space-y-6 lg:col-span-7 xl:col-span-8">
            {/* Search & Category Pills */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      activeCategory === cat
                        ? "bg-[#8B1E1E] text-white"
                        : "border border-[#D8CFC0] bg-white text-[#44403C] hover:border-[#1C1917]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="relative w-full shrink-0 sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search trays..."
                  className="w-full rounded-lg border border-[#D8CFC0] bg-white py-2 pl-8 pr-3 text-xs"
                />
              </div>
            </div>

            {/* Tray Grid */}
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col justify-between gap-3 rounded-xl border border-[#E4DBCD] bg-white p-4 transition hover:border-[#8B1E1E] sm:flex-row"
                >
                  <div className="flex flex-1 flex-col justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8B1E1E]">
                        {item.category}
                      </p>
                      <h3 className="mt-0.5 text-base font-bold leading-snug text-[#1C1917]">
                        {item.name}{" "}
                        {item.zhName && (
                          <span className="font-normal text-[#78716C]">
                            {item.zhName}
                          </span>
                        )}
                      </h3>
                      {item.description && (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#57534E]">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-sm font-bold text-[#8B1E1E]">
                        ${item.basePrice.toFixed(2)}
                        {item.options.length > 1 ? "+" : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => openModal(item)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#A31B1B] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#821313]"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add
                      </button>
                    </div>
                  </div>
                  {item.imageUrl && (
                    <div className="w-full shrink-0 sm:w-28">
                      <MediaFrame
                        src={item.imageUrl}
                        alt={item.name}
                        placeholderLabel={item.name}
                        aspectClass="aspect-square"
                        className="rounded-lg border border-[#EFE8DC]"
                      />
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>

          {/* Right: Sticky Checkout Panel */}
          <aside className="rounded-2xl border border-[#D8CFC0] bg-white p-6 shadow-sm lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4">
            <h3 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
              Catering Order ({selectedLoc.name})
            </h3>
            <p className="mt-0.5 text-xs text-[#57534E]">
              {selectedLoc.address}, {selectedLoc.cityState} ·{" "}
              {serviceType === "delivery"
                ? `Delivery (${deliveryFeeLabel}, within ${
                    orderConfig.deliveryRadiusMiles ?? 5
                  } mi)`
                : "Store Pickup"}
            </p>

            {!stripeEnabledForStore && (
              <div className="mt-4 rounded-xl border border-[#B88E44]/50 bg-[#FAF3E3] p-3.5 text-xs text-[#7C591A]">
                {anyStripeActive ? (
                  <>
                    Online card payment is currently enabled for select
                    locations. Build your tray estimate below or submit a
                    request for <strong>{selectedLoc.name}</strong> via the{" "}
                    <a href="#inquiry-form" className="font-semibold underline">
                      Catering Inquiry Form
                    </a>
                    .
                  </>
                ) : (
                  <>
                    Select your catering trays below to calculate a full
                    estimate with delivery and NYC tax, then submit your booking
                    via the{" "}
                    <a href="#inquiry-form" className="font-semibold underline">
                      Catering Inquiry Form
                    </a>
                    .
                  </>
                )}
              </div>
            )}

            {/* Cart Items */}
            <div className="mt-5 border-t border-[#EFE8DC] pt-4">
              {cart.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#78716C]">
                  Select catering trays on the left to build your order.
                </p>
              ) : (
                <ul className="max-h-60 space-y-3 overflow-y-auto pr-1">
                  {cart.map((line) => (
                    <li
                      key={line.key}
                      className="flex items-start justify-between gap-2 border-b border-[#F2EBE0] pb-2.5 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#1C1917]">
                          {line.name}
                        </p>
                        <p className="text-[11px] text-[#78716C]">
                          {line.optionLabel} · ${line.unitPrice.toFixed(2)} ea
                        </p>
                        {line.specialRequest && (
                          <p className="mt-0.5 italic text-[#57534E]">
                            Note: {line.specialRequest}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) =>
                              prev
                                .map((c) =>
                                  c.key === line.key
                                    ? { ...c, quantity: c.quantity - 1 }
                                    : c
                                )
                                .filter((c) => c.quantity > 0)
                            )
                          }
                          aria-label="Decrease quantity"
                          className="rounded border border-[#D8CFC0] p-1 hover:bg-[#FAF7F2]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center font-semibold">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) =>
                              prev.map((c) =>
                                c.key === line.key
                                  ? { ...c, quantity: c.quantity + 1 }
                                  : c
                              )
                            )
                          }
                          aria-label="Increase quantity"
                          className="rounded border border-[#D8CFC0] p-1 hover:bg-[#FAF7F2]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) =>
                              prev.filter((c) => c.key !== line.key)
                            )
                          }
                          aria-label="Remove item"
                          className="ml-1 text-[#78716C] hover:text-[#8B1E1E]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Checkout Form Details */}
            <form onSubmit={handleCheckout} className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#1C1917]">
                  {serviceType === "delivery"
                    ? `Delivery Date & Time (${requiredLeadHours}+ hrs notice) *`
                    : `Pickup Date & Time (${requiredLeadHours}+ hrs notice) *`}
                </label>
                <input
                  type="datetime-local"
                  required
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-xs"
                />
              </div>

              {serviceType === "delivery" && (
                <>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      required
                      placeholder={`Manhattan Delivery Address (within ${
                        orderConfig.deliveryRadiusMiles ?? 5
                      } mi) *`}
                      value={deliveryAddress}
                      onChange={(e) => {
                        setDeliveryAddress(e.target.value);
                        setRadiusCheck({ status: "idle", message: "" });
                      }}
                      className="min-w-0 flex-1 rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={verifyAddressDistance}
                      className="shrink-0 rounded-lg border border-[#D8CFC0] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#1C1917] hover:border-[#8B1E1E]"
                    >
                      Check Zone
                    </button>
                  </div>
                  {radiusCheck.message && (
                    <p
                      className={`text-[11px] font-medium ${
                        radiusCheck.status === "out"
                          ? "text-[#8B1E1E]"
                          : radiusCheck.status === "ok"
                          ? "text-[#2F6B48]"
                          : "text-[#57534E]"
                      }`}
                    >
                      {radiusCheck.message}
                    </p>
                  )}
                  <input
                    type="text"
                    placeholder="Building / Suite / Delivery instructions"
                    value={deliveryInstructions}
                    onChange={(e) => setDeliveryInstructions(e.target.value)}
                    className="w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-xs"
                  />
                </>
              )}

              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Company (Optional)"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-xs"
                />
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="email"
                  required
                  placeholder="Email for Receipt *"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-xs"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number *"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-xs"
                />
              </div>

              {/* Tip Selector */}
              {orderConfig.enableTipping !== false && (
                <div className="pt-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E]">
                    Optional Staff Tip
                  </p>
                  <div className="mt-1.5 grid grid-cols-5 gap-1">
                    {(["10", "15", "20", "custom", "0"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTipMode(mode)}
                        className={`rounded-md border py-1.5 text-[11px] font-semibold ${
                          tipMode === mode
                            ? "border-[#8B1E1E] bg-[#FAF3E3] text-[#8B1E1E]"
                            : "border-[#E4DBCD] bg-white text-[#44403C]"
                        }`}
                      >
                        {mode === "custom"
                          ? "Custom"
                          : mode === "0"
                          ? "No Tip"
                          : `${mode}%`}
                      </button>
                    ))}
                  </div>
                  {tipMode === "custom" && (
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={customTip}
                      onChange={(e) => setCustomTip(e.target.value)}
                      placeholder="Custom tip ($)"
                      className="mt-2 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-1.5 text-xs"
                    />
                  )}
                </div>
              )}

              {/* Totals Breakdown */}
              <div className="space-y-1.5 border-t border-[#EFE8DC] pt-3 text-xs text-[#44403C]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>NYC Tax ({orderConfig.taxRatePercent}%)</span>
                  <span>${taxAmount.toFixed(2)}</span>
                </div>
                {serviceType === "delivery" && (
                  <div className="flex justify-between">
                    <span>Catering Delivery Fee ({deliveryFeeLabel})</span>
                    <span>${deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                {orderConfig.enableTipping !== false && (
                  <div className="flex justify-between">
                    <span>Tip</span>
                    <span>${tipAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#EFE8DC] pt-2 text-base font-bold text-[#1C1917]">
                  <span>Total</span>
                  <span className="text-[#8B1E1E]">${total.toFixed(2)}</span>
                </div>
              </div>

              {minRequired > 0 && subtotal > 0 && subtotal < minRequired && (
                <p className="rounded-lg border border-[#B88E44]/50 bg-[#FAF3E3] p-2.5 text-xs text-[#7C591A]">
                  Minimum catering subtotal is{" "}
                  <strong>${minRequired.toFixed(2)}</strong> — add{" "}
                  <strong>${(minRequired - subtotal).toFixed(2)}</strong> more
                  to proceed to checkout.
                </p>
              )}

              {errorMsg && (
                <p className="rounded-lg border border-[#8B1E1E]/40 bg-[#FDF2F2] p-2.5 text-xs font-medium text-[#7A1818]">
                  {errorMsg}
                </p>
              )}

              {stripeEnabledForStore ? (
                <>
                  <button
                    type="submit"
                    disabled={
                      submitting ||
                      cart.length === 0 ||
                      radiusCheck.status === "out" ||
                      (minRequired > 0 && subtotal < minRequired)
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#8B1E1E] py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#6C1414] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CreditCard className="h-4 w-4" />
                    {submitting
                      ? "Redirecting to Stripe..."
                      : `Checkout with Stripe · $${total.toFixed(2)}`}
                  </button>
                  <p className="text-center text-[10px] leading-relaxed text-[#78716C]">
                    Supports Credit/Debit Card, Apple Pay &amp; Google Pay via
                    Stripe Checkout.
                    {orderConfig.cancellationPolicy
                      ? ` ${orderConfig.cancellationPolicy}`
                      : ""}
                  </p>
                </>
              ) : (
                <>
                  <a
                    href="#inquiry-form"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#8B1E1E] py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#6C1414]"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Request Catering Booking
                    {total > 0 ? ` · Est. $${total.toFixed(2)}` : ""}
                  </a>
                  <p className="text-center text-[10px] leading-relaxed text-[#78716C]">
                    Our catering team will confirm event availability and
                    finalize your order details.
                    {orderConfig.cancellationPolicy
                      ? ` ${orderConfig.cancellationPolicy}`
                      : ""}
                  </p>
                </>
              )}
            </form>
          </aside>
        </div>
      </div>

      {/* Item Options Modal */}
      {modalItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#D8CFC0] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                  {modalItem.name}
                </h3>
                {modalItem.zhName && (
                  <p className="text-xs text-[#78716C]">{modalItem.zhName}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setModalItem(null)}
                aria-label="Close"
                className="rounded-lg border border-[#E4DBCD] p-1.5 text-[#57534E] hover:text-[#1C1917]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {modalItem.description && (
              <p className="mt-2 text-xs leading-relaxed text-[#57534E]">
                {modalItem.description}
              </p>
            )}

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1C1917]">
                Tray / Preparation Choice
              </p>
              <div className="mt-2 space-y-2">
                {modalItem.options.map((opt, idx) => (
                  <label
                    key={opt.label}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm ${
                      modalOptionIndex === idx
                        ? "border-[#8B1E1E] bg-[#FAF3E3]"
                        : "border-[#E4DBCD] bg-[#FAF7F2]"
                    }`}
                  >
                    <span className="flex items-center gap-2 font-medium text-[#1C1917]">
                      <input
                        type="radio"
                        name="tray-opt"
                        checked={modalOptionIndex === idx}
                        onChange={() => setModalOptionIndex(idx)}
                      />
                      {opt.label}
                    </span>
                    <span className="font-semibold text-[#8B1E1E]">
                      {opt.priceDelta > 0
                        ? `+$${opt.priceDelta.toFixed(2)}`
                        : `$${modalItem.basePrice.toFixed(2)}`}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]">
                Special Requests
              </label>
              <textarea
                rows={2}
                value={modalNote}
                onChange={(e) => setModalNote(e.target.value)}
                placeholder="Allergies, extra dipping sauces, utensil count..."
                className="mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-xs"
              />
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#EFE8DC] pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                  className="rounded-lg border border-[#D8CFC0] p-2"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-6 text-center text-sm font-bold">
                  {modalQty}
                </span>
                <button
                  type="button"
                  onClick={() => setModalQty((q) => Math.min(25, q + 1))}
                  className="rounded-lg border border-[#D8CFC0] p-2"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={confirmAddToCart}
                className="flex-1 rounded-lg bg-[#8B1E1E] py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#6C1414]"
              >
                Add to Order · $
                {(
                  (modalItem.basePrice +
                    (modalItem.options[modalOptionIndex]?.priceDelta || 0)) *
                  modalQty
                ).toFixed(2)}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
