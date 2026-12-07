"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import type { CateringOrder, CateringOrderStatus, SiteContent } from "@/lib/types";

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

  const handleRefund = async (orderId: string) => {
    if (
      !window.confirm(
        `Cancel and issue a FULL Stripe refund for order ${orderId}?`
      )
    ) {
      return;
    }
    setBusyId(orderId);
    setActionMsg("");
    try {
      const res = await fetch("/api/cms/catering-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "refund", orderId }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setActionMsg(json.error || "Refund failed.");
      } else {
        setActionMsg(
          `Full Stripe refund issued for ${orderId} and confirmation emailed to customer.`
        );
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

  const orderConfig = draft.catering.orderConfig || {
    enabled: true,
    leadTimeHours: 3,
    minOrderAmount: 0,
    deliveryMinOrder: 0,
    deliveryFee: 30,
    taxRatePercent: 8.875,
    notificationEmail2: "",
    cancellationPolicy: "",
  };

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
              Each Manhattan storefront routes payments directly to its own LLC
              Stripe account and bank account.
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
                        {row.webhookConfigured ? "· Webhook OK" : "· Add Webhook Secret"}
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

      {/* Editable Order Settings & Dual Notification Emails */}
      <div className="border border-[#D8CFC0] bg-white p-6 space-y-4">
        <div className="border-b border-[#EFE8DC] pb-3">
          <h2 className="font-serif-display text-2xl font-semibold">
            Catering Ordering Rules &amp; Dual Email Alerts
          </h2>
          <p className="text-xs text-[#57534E]">
            Changes here apply after clicking <strong>Save Draft</strong> and{" "}
            <strong>Publish Live</strong> in the top bar.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          <label className="block font-semibold">
            Advance Notice (Hours)
            <input
              type="number"
              min={1}
              value={orderConfig.leadTimeHours}
              onChange={(e) =>
                updateDraft((d) => ({
                  ...d,
                  catering: {
                    ...d.catering,
                    orderConfig: {
                      ...orderConfig,
                      leadTimeHours: Math.max(1, Number(e.target.value) || 3),
                    },
                  },
                }))
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block font-semibold">
            Delivery Fee ($)
            <input
              type="number"
              step="0.01"
              min={0}
              value={orderConfig.deliveryFee}
              onChange={(e) =>
                updateDraft((d) => ({
                  ...d,
                  catering: {
                    ...d.catering,
                    orderConfig: {
                      ...orderConfig,
                      deliveryFee: Math.max(0, Number(e.target.value) || 0),
                    },
                  },
                }))
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block font-semibold">
            NYC Tax Rate (%)
            <input
              type="number"
              step="0.001"
              min={0}
              value={orderConfig.taxRatePercent}
              onChange={(e) =>
                updateDraft((d) => ({
                  ...d,
                  catering: {
                    ...d.catering,
                    orderConfig: {
                      ...orderConfig,
                      taxRatePercent: Math.max(0, Number(e.target.value) || 0),
                    },
                  },
                }))
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block font-semibold">
            Minimum Pickup Order ($)
            <input
              type="number"
              step="1"
              min={0}
              value={orderConfig.minOrderAmount}
              onChange={(e) =>
                updateDraft((d) => ({
                  ...d,
                  catering: {
                    ...d.catering,
                    orderConfig: {
                      ...orderConfig,
                      minOrderAmount: Math.max(0, Number(e.target.value) || 0),
                    },
                  },
                }))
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
                updateDraft((d) => ({
                  ...d,
                  catering: {
                    ...d.catering,
                    orderConfig: {
                      ...orderConfig,
                      deliveryMinOrder: Math.max(
                        0,
                        Number(e.target.value) || 0
                      ),
                    },
                  },
                }))
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block font-semibold">
            2nd Global Notification Email
            <input
              type="email"
              placeholder="manager@emperor-dumpling.com"
              value={orderConfig.notificationEmail2}
              onChange={(e) =>
                updateDraft((d) => ({
                  ...d,
                  catering: {
                    ...d.catering,
                    orderConfig: {
                      ...orderConfig,
                      notificationEmail2: e.target.value,
                    },
                  },
                }))
              }
              className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm font-normal"
            />
          </label>
        </div>
      </div>

      {/* Paid Orders Table */}
      <div className="border border-[#D8CFC0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8DC] pb-4">
          <div>
            <h2 className="flex items-center gap-2 font-serif-display text-2xl font-semibold">
              <CreditCard className="h-5 w-5 text-[#8B1E1E]" />
              Paid &amp; Pending Catering Orders ({orders.length})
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
          <p className="py-10 text-center text-sm text-[#78716C]">
            No online catering checkout orders yet.
          </p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="border border-[#E4DBCD] bg-[#FAF7F2] p-4 text-sm space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#1C1917]">{order.id}</span>
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-bold uppercase ${
                        order.status === "paid" || order.status === "accepted"
                          ? "bg-[#EFF7F2] text-[#1D4730]"
                          : order.status === "refunded" ||
                            order.status === "failed" ||
                            order.status === "cancelled"
                          ? "bg-[#FDF2F2] text-[#7A1818]"
                          : "bg-[#FAF3E3] text-[#7C591A]"
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="text-xs font-semibold text-[#8B1E1E]">
                      ${order.totalAmount.toFixed(2)}
                    </span>
                  </div>
                  <span className="text-xs text-[#78716C]">
                    {new Date(order.createdAt).toLocaleString()}
                  </span>
                </div>

                <p className="text-xs text-[#44403C]">
                  <strong>{order.locationName}</strong> ·{" "}
                  <span className="uppercase">{order.serviceType}</span> ·
                  Scheduled: <strong>{order.scheduledFor}</strong>
                  {order.deliveryAddress ? ` · To: ${order.deliveryAddress}` : ""}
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
                      onClick={() => handleStatusUpdate(order.id, "accepted")}
                      className="bg-[#1D4730] px-3 py-1.5 font-semibold text-white"
                    >
                      Accept Order
                    </button>
                  )}
                  {(order.status === "paid" || order.status === "accepted") && (
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => handleStatusUpdate(order.id, "completed")}
                      className="border border-[#1C1917] bg-white px-3 py-1.5 font-semibold text-[#1C1917]"
                    >
                      Mark Completed
                    </button>
                  )}
                  {order.stripePaymentIntentId &&
                    order.status !== "refunded" && (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => handleRefund(order.id)}
                        className="border border-[#8B1E1E] bg-white px-3 py-1.5 font-semibold text-[#8B1E1E] hover:bg-[#FDF2F2]"
                      >
                        Cancel &amp; Full Stripe Refund
                      </button>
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
