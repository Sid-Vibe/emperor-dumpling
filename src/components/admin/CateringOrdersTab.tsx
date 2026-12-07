"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
} from "lucide-react";
import type {
  CateringOrder,
  CateringOrderConfig,
  CateringOrderStatus,
  PrivateEventPackage,
  SiteContent,
} from "@/lib/types";
import { DEFAULT_CATERING_ORDER_CONFIG } from "@/lib/catering-catalog";

interface StripeStatusRow {
  locationSlug: string;
  displayName: string;
  configured: boolean;
  webhookConfigured: boolean;
  mode: "test" | "live" | null;
  secretEnvName: string;
  webhookEnvName: string;
}

export function CateringOrdersTab({
  draft,
  updateDraft,
}: {
  draft: SiteContent;
  updateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
}) {
  const [orders, setOrders] = useState<CateringOrder[]>([]);
  const [postgresConfigured, setPostgresConfigured] = useState(false);
  const [stripeLocations, setStripeLocations] = useState<StripeStatusRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [partialInputs, setPartialInputs] = useState<Record<string, string>>(
    {}
  );

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cms/catering-orders");
      if (res.ok) {
        const data = (await res.json()) as {
          orders: CateringOrder[];
          postgresConfigured: boolean;
          stripeLocations: StripeStatusRow[];
        };
        setOrders(data.orders);
        setPostgresConfigured(data.postgresConfigured);
        setStripeLocations(data.stripeLocations);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusUpdate = async (
    orderId: string,
    status: CateringOrderStatus
  ) => {
    setBusyId(orderId);
    setActionMsg("");
    try {
      const res = await fetch("/api/cms/catering-orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status }),
      });
      if (res.ok) {
        setActionMsg(`Order ${orderId} updated to ${status}.`);
        await fetchOrders();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleRefund = async (order: CateringOrder, isPartial: boolean) => {
    const remaining =
      Math.round((order.totalAmount - (order.refundedAmount || 0)) * 100) / 100;
    const partialVal = Number(partialInputs[order.id] || 0);
    const amount = isPartial ? partialVal : remaining;

    if (isPartial && (!(amount > 0) || amount > remaining + 0.01)) {
      setActionMsg(
        `Enter a valid partial refund amount between $0.01 and $${remaining.toFixed(
          2
        )}.`
      );
      return;
    }

    if (
      !window.confirm(
        `Issue a ${
          isPartial ? `partial refund of $${amount.toFixed(2)}` : `FULL refund of $${remaining.toFixed(2)}`
        } via Stripe for order ${order.id}?`
      )
    ) {
      return;
    }

    setBusyId(order.id);
    setActionMsg("");
    try {
      const res = await fetch("/api/cms/catering-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "refund",
          orderId: order.id,
          refundAmount: amount,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        refundedAmount?: number;
      };
      if (!res.ok) {
        setActionMsg(json.error || "Refund failed.");
      } else {
        setActionMsg(
          `Stripe refund of $${(json.refundedAmount ?? amount).toFixed(
            2
          )} issued for ${order.id} and emailed to customer.`
        );
        setPartialInputs((prev) => ({ ...prev, [order.id]: "" }));
        await fetchOrders();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleSyncStripe = async () => {
    setBusyId("sync");
    setActionMsg("");
    try {
      const res = await fetch("/api/cms/catering-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync" }),
      });
      const json = (await res.json()) as { recovered?: number };
      setActionMsg(
        `Synced Stripe sessions: ${json.recovered ?? 0} pending order(s) finalized.`
      );
      await fetchOrders();
    } finally {
      setBusyId(null);
    }
  };

  const orderConfig: CateringOrderConfig = {
    ...DEFAULT_CATERING_ORDER_CONFIG,
    ...(draft.catering.orderConfig || {}),
  };

  const updateOrderConfig = (patch: Partial<CateringOrderConfig>) => {
    updateDraft((d) => ({
      ...d,
      catering: {
        ...d.catering,
        orderConfig: {
          ...orderConfig,
          ...patch,
        },
      },
    }));
  };

  const packages = orderConfig.privateEventPackages || [];
  const cateringMenu = draft.catering.cateringMenu || [];

  return (
    <div className="space-y-6">
      {/* Database & Multi-LLC Stripe Readiness */}
      <div className="border border-[#D8CFC0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold">
              Multi-LLC Stripe &amp; Database Status
            </h2>
            <p className="text-xs text-[#57534E]">
              Catering &amp; 8th Ave Private Party payments route directly to
              each storefront&apos;s own LLC Stripe account.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {postgresConfigured ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF7F2] px-3 py-1 text-xs font-semibold text-[#1D4730]">
                <CheckCircle2 className="h-3.5 w-3.5" /> Postgres Connected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF3E3] px-3 py-1 text-xs font-semibold text-[#7C591A]">
                <AlertTriangle className="h-3.5 w-3.5" /> No Postgres URL (Using
                JSON Fallback)
              </span>
            )}
          </div>
        </div>

        <div className="overflow-x-auto border border-[#E4DBCD]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E4DBCD] bg-[#FAF7F2] text-[11px] uppercase tracking-wider text-[#57534E]">
              <tr>
                <th className="px-3 py-2">Location / LLC</th>
                <th className="px-3 py-2">Stripe Key Env Var</th>
                <th className="px-3 py-2">Webhook Endpoint</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE8DC]">
              {stripeLocations.map((row) => (
                <tr key={row.locationSlug}>
                  <td className="px-3 py-2 font-semibold text-[#1C1917]">
                    {row.displayName}
                  </td>
                  <td className="px-3 py-2 font-mono text-[11px] text-[#44403C]">
                    {row.secretEnvName}
                  </td>
                  <td className="px-3 py-2 font-mono text-[11px] text-[#44403C]">
                    /api/webhooks/stripe/{row.locationSlug}
                  </td>
                  <td className="px-3 py-2">
                    {row.configured ? (
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          row.mode === "live"
                            ? "bg-[#EFF7F2] text-[#1D4730]"
                            : "bg-[#FAF3E3] text-[#7C591A]"
                        }`}
                      >
                        {row.mode === "live" ? "Live Mode" : "Test Mode"}{" "}
                        {row.webhookConfigured
                          ? "· Webhook OK"
                          : "· Add Webhook Secret"}
                      </span>
                    ) : (
                      <span className="rounded bg-[#F2EBE0] px-2 py-0.5 text-[10px] text-[#78716C]">
                        Not Configured
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Orders Management Table */}
      <div className="border border-[#D8CFC0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8DC] pb-4">
          <div>
            <h2 className="flex items-center gap-2 font-serif-display text-2xl font-semibold">
              <CreditCard className="h-5 w-5 text-[#8B1E1E]" />
              Catering &amp; Private Event Orders ({orders.length})
            </h2>
            {actionMsg && (
              <p className="mt-1 text-xs font-medium text-[#2F6B48]">
                {actionMsg}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSyncStripe}
              disabled={busyId === "sync"}
              className="inline-flex items-center gap-1.5 border border-[#8B1E1E] px-3 py-1.5 text-xs font-semibold text-[#8B1E1E] hover:bg-[#FAF3E3]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {busyId === "sync" ? "Syncing..." : "Sync Missing from Stripe"}
            </button>
            <button
              type="button"
              onClick={fetchOrders}
              className="inline-flex items-center gap-1 border border-[#D8CFC0] px-3 py-1.5 text-xs"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </div>

        {orders.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#78716C]">
            No online catering checkout orders yet.
          </p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const remainingRefundable =
                Math.round(
                  (order.totalAmount - (order.refundedAmount || 0)) * 100
                ) / 100;
              return (
                <div
                  key={order.id}
                  className="border border-[#E4DBCD] bg-[#FAF7F2] p-4 text-sm space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#1C1917]">
                        {order.id}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-bold uppercase ${
                          order.status === "paid" ||
                          order.status === "accepted" ||
                          order.status === "completed"
                            ? "bg-[#EFF7F2] text-[#1D4730]"
                            : order.status === "refunded" ||
                              order.status === "partially_refunded" ||
                              order.status === "failed" ||
                              order.status === "cancelled"
                            ? "bg-[#FDF2F2] text-[#7A1818]"
                            : "bg-[#FAF3E3] text-[#7C591A]"
                        }`}
                      >
                        {order.status.replace("_", " ")}
                      </span>
                      <span className="text-xs font-semibold text-[#8B1E1E]">
                        ${order.totalAmount.toFixed(2)}
                      </span>
                      {(order.refundedAmount || 0) > 0 && (
                        <span className="text-xs font-medium text-[#7A1818]">
                          (Refunded: ${(order.refundedAmount || 0).toFixed(2)})
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[#78716C]">
                      {new Date(order.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs text-[#44403C]">
                    <strong>{order.locationName}</strong> ·{" "}
                    <span className="uppercase">{order.serviceType}</span> ·
                    Scheduled: <strong>{order.scheduledFor}</strong>
                    {order.deliveryAddress
                      ? ` · To: ${order.deliveryAddress}`
                      : ""}
                    {order.deliveryDistanceMiles !== undefined
                      ? ` (${order.deliveryDistanceMiles.toFixed(1)} mi)`
                      : ""}
                  </p>
                  <p className="text-xs text-[#44403C]">
                    Customer: {order.customerName} ({order.customerEmail} ·{" "}
                    {order.customerPhone})
                  </p>

                  <ul className="border-t border-[#E4DBCD] pt-2 text-xs text-[#1C1917]">
                    {order.items.map((it, idx) => (
                      <li key={`${it.itemId}-${idx}`}>
                        • {it.quantity}x {it.name} ({it.optionLabel}) — $
                        {it.lineTotal.toFixed(2)}
                        {it.specialRequest ? ` [${it.specialRequest}]` : ""}
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#E4DBCD] pt-2 text-xs">
                    {order.status === "paid" && (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() =>
                          handleStatusUpdate(order.id, "accepted")
                        }
                        className="bg-[#1D4730] px-3 py-1.5 font-semibold text-white"
                      >
                        Confirm / Accept Order
                      </button>
                    )}
                    {(order.status === "paid" || order.status === "accepted") && (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() =>
                          handleStatusUpdate(order.id, "completed")
                        }
                        className="border border-[#1C1917] bg-white px-3 py-1.5 font-semibold text-[#1C1917]"
                      >
                        Mark Completed
                      </button>
                    )}
                    {order.status !== "cancelled" &&
                      order.status !== "refunded" && (
                        <button
                          type="button"
                          disabled={busyId === order.id}
                          onClick={() =>
                            handleStatusUpdate(order.id, "cancelled")
                          }
                          className="border border-[#D8CFC0] bg-white px-3 py-1.5 text-[#57534E] hover:border-[#1C1917]"
                        >
                          Cancel Order
                        </button>
                      )}

                    {order.stripePaymentIntentId && remainingRefundable > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === order.id}
                          onClick={() => handleRefund(order, false)}
                          className="border border-[#8B1E1E] bg-white px-3 py-1.5 font-semibold text-[#8B1E1E] hover:bg-[#FDF2F2]"
                        >
                          Full Refund (${remainingRefundable.toFixed(2)})
                        </button>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          max={remainingRefundable}
                          placeholder="Partial $"
                          value={partialInputs[order.id] || ""}
                          onChange={(e) =>
                            setPartialInputs((prev) => ({
                              ...prev,
                              [order.id]: e.target.value,
                            }))
                          }
                          className="w-24 border border-[#D8CFC0] bg-white px-2 py-1 text-xs"
                        />
                        <button
                          type="button"
                          disabled={busyId === order.id}
                          onClick={() => handleRefund(order, true)}
                          className="border border-[#8B1E1E] bg-[#FAF3E3] px-2.5 py-1.5 font-semibold text-[#8B1E1E]"
                        >
                          Partial Refund
                        </button>
                      </div>
                    )}

                    {order.stripeReceiptUrl && (
                      <a
                        href={order.stripeReceiptUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto inline-flex items-center gap-1 text-[#8B1E1E] underline"
                      >
                        Stripe Receipt <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* All Self-Service Catering Checkout Rules (No Developer Needed) */}
      <div className="border border-[#D8CFC0] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8DC] pb-3">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold">
              Catering Rules, Fees, Radius, Policy &amp; Notifications
            </h2>
            <p className="text-xs text-[#57534E]">
              Click <strong>Save Draft</strong> and <strong>Publish Live</strong>{" "}
              at the top right after making changes.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={orderConfig.enabled}
              onChange={(e) =>
                updateOrderConfig({ enabled: e.target.checked })
              }
            />
            Online Catering Checkout Enabled
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <label className="block font-semibold">
            Minimum Catering Order ($)
            <input
              type="number"
              step="1"
              min={0}
              value={orderConfig.minOrderAmount}
              onChange={(e) =>
                updateOrderConfig({
                  minOrderAmount: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block font-semibold">
            Minimum Delivery Order ($)
            <input
              type="number"
              step="1"
              min={0}
              value={orderConfig.deliveryMinOrder}
              onChange={(e) =>
                updateOrderConfig({
                  deliveryMinOrder: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block font-semibold">
            Delivery Fee Calculation
            <select
              value={orderConfig.deliveryFeeType || "percent"}
              onChange={(e) =>
                updateOrderConfig({
                  deliveryFeeType:
                    e.target.value === "flat" ? "flat" : "percent",
                })
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            >
              <option value="percent">% of Subtotal (e.g. 10%)</option>
              <option value="flat">Flat Dollar Amount ($)</option>
            </select>
          </label>
          {(orderConfig.deliveryFeeType || "percent") === "percent" ? (
            <label className="block font-semibold">
              Delivery Fee (% of Subtotal)
              <input
                type="number"
                step="0.5"
                min={0}
                value={orderConfig.deliveryFeePercent ?? 10}
                onChange={(e) =>
                  updateOrderConfig({
                    deliveryFeePercent: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
              />
            </label>
          ) : (
            <label className="block font-semibold">
              Flat Delivery Fee ($)
              <input
                type="number"
                step="0.01"
                min={0}
                value={orderConfig.deliveryFee}
                onChange={(e) =>
                  updateOrderConfig({
                    deliveryFee: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
              />
            </label>
          )}
          <label className="block font-semibold">
            Delivery Radius (Miles from Store)
            <input
              type="number"
              step="0.5"
              min={0.5}
              value={orderConfig.deliveryRadiusMiles ?? 5}
              onChange={(e) =>
                updateOrderConfig({
                  deliveryRadiusMiles: Math.max(
                    0.5,
                    Number(e.target.value) || 5
                  ),
                })
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block font-semibold">
            Delivery Advance Notice (Hours)
            <input
              type="number"
              min={1}
              value={orderConfig.leadTimeHours}
              onChange={(e) =>
                updateOrderConfig({
                  leadTimeHours: Math.max(1, Number(e.target.value) || 3),
                })
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block font-semibold">
            Pickup Advance Notice (Hours)
            <input
              type="number"
              min={0.5}
              step="0.5"
              value={orderConfig.pickupLeadTimeHours ?? 2}
              onChange={(e) =>
                updateOrderConfig({
                  pickupLeadTimeHours: Math.max(
                    0.5,
                    Number(e.target.value) || 2
                  ),
                })
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block font-semibold">
            NYC Sales Tax Rate (%)
            <input
              type="number"
              step="0.001"
              min={0}
              value={orderConfig.taxRatePercent}
              onChange={(e) =>
                updateOrderConfig({
                  taxRatePercent: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 text-xs">
          <label className="block font-semibold">
            Primary Order Notification Email
            <input
              type="email"
              placeholder="8ave@emperor-dumpling.com"
              value={orderConfig.notificationEmail1 || ""}
              onChange={(e) =>
                updateOrderConfig({ notificationEmail1: e.target.value })
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block font-semibold">
            2nd Notification Email (Manager / Backup)
            <input
              type="email"
              placeholder="manager@emperor-dumpling.com"
              value={orderConfig.notificationEmail2}
              onChange={(e) =>
                updateOrderConfig({ notificationEmail2: e.target.value })
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={orderConfig.enableTipping !== false}
              onChange={(e) =>
                updateOrderConfig({ enableTipping: e.target.checked })
              }
            />
            Enable Optional Tipping (10%, 15%, 20%, Custom, No Tip)
          </label>
        </div>

        <label className="block text-xs font-semibold">
          Cancellation &amp; Refund Policy (Shown on Checkout &amp; Email Receipts)
          <textarea
            rows={2}
            value={orderConfig.cancellationPolicy}
            onChange={(e) =>
              updateOrderConfig({ cancellationPolicy: e.target.value })
            }
            className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
          />
        </label>
      </div>

      {/* 8th Ave Private Party Packages / Deposits Editor */}
      <div className="border border-[#D8CFC0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE8DC] pb-3">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold">
              8th Ave Private Party Packages &amp; Deposits
            </h2>
            <p className="text-xs text-[#57534E]">
              Shown under Private Party Bookings (688 8th Avenue, 2nd Floor).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const nextPkg: PrivateEventPackage = {
                id: `pe-pkg-${Date.now()}`,
                name: "New Private Event Package",
                description: "Includes 2nd floor private space.",
                price: 500,
                isDeposit: true,
              };
              updateOrderConfig({
                privateEventPackages: [...packages, nextPkg],
              });
            }}
            className="inline-flex items-center gap-1 bg-[#8B1E1E] px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Add Package / Deposit
          </button>
        </div>

        <div className="space-y-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="grid gap-3 border border-[#E4DBCD] bg-[#FAF7F2] p-4 sm:grid-cols-12 items-start text-xs"
            >
              <div className="sm:col-span-5">
                <input
                  type="text"
                  value={pkg.name}
                  onChange={(e) =>
                    updateOrderConfig({
                      privateEventPackages: packages.map((p) =>
                        p.id === pkg.id ? { ...p, name: e.target.value } : p
                      ),
                    })
                  }
                  placeholder="Package Title"
                  className="w-full border border-[#D8CFC0] bg-white px-2.5 py-1.5 font-semibold"
                />
                <input
                  type="text"
                  value={pkg.description}
                  onChange={(e) =>
                    updateOrderConfig({
                      privateEventPackages: packages.map((p) =>
                        p.id === pkg.id
                          ? { ...p, description: e.target.value }
                          : p
                      ),
                    })
                  }
                  placeholder="Description"
                  className="mt-1.5 w-full border border-[#D8CFC0] bg-white px-2.5 py-1.5"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block font-semibold">Price ($)</label>
                <input
                  type="number"
                  step="1"
                  min={1}
                  value={pkg.price}
                  onChange={(e) =>
                    updateOrderConfig({
                      privateEventPackages: packages.map((p) =>
                        p.id === pkg.id
                          ? { ...p, price: Number(e.target.value) || 0 }
                          : p
                      ),
                    })
                  }
                  className="mt-1 w-full border border-[#D8CFC0] bg-white px-2.5 py-1.5"
                />
              </div>
              <div className="sm:col-span-3 pt-5">
                <label className="inline-flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={pkg.isDeposit}
                    onChange={(e) =>
                      updateOrderConfig({
                        privateEventPackages: packages.map((p) =>
                          p.id === pkg.id
                            ? { ...p, isDeposit: e.target.checked }
                            : p
                        ),
                      })
                    }
                  />
                  Reservation Deposit (Tax-Exempt)
                </label>
              </div>
              <div className="sm:col-span-1 pt-5 text-right">
                <button
                  type="button"
                  onClick={() =>
                    updateOrderConfig({
                      privateEventPackages: packages.filter(
                        (p) => p.id !== pkg.id
                      ),
                    })
                  }
                  className="text-[#8B1E1E]"
                  title="Delete package"
                >
                  <Trash2 className="inline h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Catering Trays Quick Pricing Editor */}
      <div className="border border-[#D8CFC0] bg-white p-6 space-y-3">
        <h2 className="font-serif-display text-2xl font-semibold">
          Catering Tray Pricing ({cateringMenu.length} Trays)
        </h2>
        <p className="text-xs text-[#57534E]">
          Adjust any tray&apos;s starting price or visibility anytime without
          code changes.
        </p>
        <div className="max-h-96 overflow-y-auto border border-[#E4DBCD] divide-y divide-[#EFE8DC]">
          {cateringMenu.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
            >
              <div className="min-w-0 flex-1">
                <span className="font-semibold text-[#1C1917]">{item.name}</span>{" "}
                <span className="text-[#78716C]">({item.category})</span>
              </div>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={item.visible}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        catering: {
                          ...d.catering,
                          cateringMenu: (d.catering.cateringMenu || []).map(
                            (m) =>
                              m.id === item.id
                                ? { ...m, visible: e.target.checked }
                                : m
                          ),
                        },
                      }))
                    }
                  />
                  Show
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={item.basePrice}
                  onChange={(e) =>
                    updateDraft((d) => ({
                      ...d,
                      catering: {
                        ...d.catering,
                        cateringMenu: (d.catering.cateringMenu || []).map((m) =>
                          m.id === item.id
                            ? { ...m, basePrice: Number(e.target.value) || 0 }
                            : m
                        ),
                      },
                    }))
                  }
                  className="w-20 border border-[#D8CFC0] bg-[#FAF7F2] px-2 py-1 text-right font-semibold"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
