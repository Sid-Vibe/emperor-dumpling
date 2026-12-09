"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, CreditCard, Sparkles } from "lucide-react";
import type { PrivateEventPackage } from "@/lib/types";

const OCCASIONS = [
  "Birthday Celebration",
  "Corporate Mixer / Team Dinner",
  "Family Gathering",
  "Graduation / Milestone",
  "Pre-Theater Group Dinner",
  "Other Private Event",
];

export function PrivateEventInquiryForm({
  packages = [],
  stripeEnabledFor8thAve = false,
  taxRatePercent = 8.875,
}: {
  packages?: PrivateEventPackage[];
  stripeEnabledFor8thAve?: boolean;
  taxRatePercent?: number;
}) {
  const canPayOnline = stripeEnabledFor8thAve && packages.length > 0;
  const [mode, setMode] = useState<"inquiry" | "deposit">(
    canPayOnline ? "deposit" : "inquiry"
  );
  const [selectedPackageId, setSelectedPackageId] = useState(
    packages[0]?.id || ""
  );
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventDateTime, setEventDateTime] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [mountedAt] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const selectedPackage = packages.find((p) => p.id === selectedPackageId);
  const pkgTax =
    selectedPackage && !selectedPackage.isDeposit
      ? Math.round(selectedPackage.price * (taxRatePercent / 100) * 100) / 100
      : 0;
  const pkgTotal = selectedPackage
    ? Math.round((selectedPackage.price + pkgTax) * 100) / 100
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      if (mode === "deposit" && canPayOnline && selectedPackage) {
        const res = await fetch("/api/catering/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderCategory: "private_event",
            locationSlug: "times-square",
            serviceType: "private_event",
            scheduledFor: eventDateTime,
            customerName,
            customerEmail: email,
            customerPhone: phone,
            privatePackageId: selectedPackage.id,
            guestCount,
            occasion,
            eventNotes: notes,
          }),
        });
        const data = (await res.json()) as {
          checkoutUrl?: string;
          error?: string;
        };
        if (!res.ok || !data.checkoutUrl) {
          setResult({
            type: "error",
            message:
              data.error || "Unable to start private party Stripe checkout.",
          });
        } else {
          window.location.href = data.checkoutUrl;
        }
        return;
      }

      const res = await fetch("/api/private-event-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          email,
          phone,
          eventDateTime,
          guestCount,
          occasion,
          notes,
          website,
          submittedAt: mountedAt,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok) {
        setResult({
          type: "error",
          message: data.error || "Unable to submit private event request.",
        });
      } else {
        setResult({
          type: "success",
          message:
            "Thank you! Your Times Square (688 8th Ave) private party request has been received. Our events team will reach out shortly.",
        });
        setCustomerName("");
        setEmail("");
        setPhone("");
        setEventDateTime("");
        setGuestCount("");
        setNotes("");
      }
    } catch {
      setResult({
        type: "error",
        message: "Network error while submitting your request.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      id="private-party-form"
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#D8CFC0] bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF3E3] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8B1E1E]">
        <Sparkles className="h-3.5 w-3.5" />
        Exclusively at 688 8th Avenue · 2nd Floor
      </div>
      <h2 className="mt-3 font-serif-display text-3xl font-semibold text-[#1C1917]">
        {canPayOnline
          ? "8th Ave Private Party Booking & Deposits"
          : "8th Ave Private Party Inquiry"}
      </h2>
      <p className="mt-2 text-sm text-[#57534E]">
        {canPayOnline
          ? "Private room events are hosted exclusively on our second floor in Times Square (688 8th Ave). Pay a reservation deposit/package online or send an inquiry first."
          : "Private room events are hosted exclusively on our second floor in Times Square (688 8th Ave). Share your event details below and our events team will follow up promptly."}
      </p>

      {canPayOnline && (
        <div className="mt-5 inline-flex rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] p-1 text-xs font-semibold">
          <button
            type="button"
            disabled={!canPayOnline}
            onClick={() => setMode("deposit")}
            className={`rounded-lg px-3.5 py-2 transition ${
              mode === "deposit" && canPayOnline
                ? "bg-[#8B1E1E] text-white"
                : "text-[#44403C] disabled:opacity-50"
            }`}
          >
            Pay Deposit / Package (Stripe)
          </button>
          <button
            type="button"
            onClick={() => setMode("inquiry")}
            className={`rounded-lg px-3.5 py-2 transition ${
              mode === "inquiry"
                ? "bg-[#1C1917] text-white"
                : "text-[#44403C]"
            }`}
          >
            Send Free Inquiry First
          </button>
        </div>
      )}

      {mode === "deposit" && canPayOnline && (
        <div className="mt-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1C1917]">
            Select Private Party Package / Deposit
          </p>
          {packages.map((pkg) => (
            <label
              key={pkg.id}
              className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 text-sm transition ${
                selectedPackageId === pkg.id
                  ? "border-[#8B1E1E] bg-[#FAF3E3]"
                  : "border-[#E4DBCD] bg-[#FAF7F2]"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <input
                  type="radio"
                  name="pe-package"
                  checked={selectedPackageId === pkg.id}
                  onChange={() => setSelectedPackageId(pkg.id)}
                  className="mt-1"
                />
                <div>
                  <p className="font-semibold text-[#1C1917]">{pkg.name}</p>
                  <p className="mt-0.5 text-xs text-[#57534E]">
                    {pkg.description}
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-bold text-[#8B1E1E]">
                ${pkg.price.toFixed(2)}
              </span>
            </label>
          ))}
        </div>
      )}

      <div aria-hidden="true" className="hidden">
        <label htmlFor="pe-website">Website</label>
        <input
          id="pe-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {result && (
        <div
          role="status"
          className={`mt-6 flex items-start gap-3 rounded-lg border p-4 text-sm ${
            result.type === "success"
              ? "border-[#2F6B48]/40 bg-[#EFF7F2] text-[#1D4730]"
              : "border-[#8B1E1E]/40 bg-[#FDF2F2] text-[#7A1818]"
          }`}
        >
          {result.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          )}
          <p className="font-medium">{result.message}</p>
        </div>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="pe-name"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Full Name *
          </label>
          <input
            id="pe-name"
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="pe-occasion"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Occasion *
          </label>
          <select
            id="pe-occasion"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          >
            {OCCASIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="pe-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Email Address *
          </label>
          <input
            id="pe-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="pe-phone"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Phone Number *
          </label>
          <input
            id="pe-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="pe-datetime"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Preferred Date &amp; Time *
          </label>
          <input
            id="pe-datetime"
            type="datetime-local"
            required
            value={eventDateTime}
            onChange={(e) => setEventDateTime(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="pe-guests"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Number of Guests *
          </label>
          <input
            id="pe-guests"
            type="number"
            min={8}
            required
            placeholder="e.g., 20"
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="pe-notes"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Additional Requirements
          </label>
          <textarea
            id="pe-notes"
            rows={4}
            placeholder="Seating setup, desired shared dishes/dumplings, dietary notes, or AV/decor needs..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>
      </div>

      <div className="mt-6">
        <button
          type="submit"
          disabled={submitting}
          className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-[#8B1E1E] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#6C1414] disabled:opacity-60"
        >
          {mode === "deposit" && canPayOnline && (
            <CreditCard className="h-4 w-4" />
          )}
          {submitting
            ? "Processing..."
            : mode === "deposit" && canPayOnline && selectedPackage
            ? `Pay $${pkgTotal.toFixed(2)} via Stripe (8th Ave)`
            : "Request Private Party Date"}
        </button>
      </div>
    </form>
  );
}
