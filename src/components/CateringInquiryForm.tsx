"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import type { LocationData } from "@/lib/types";

export function CateringInquiryForm({
  locations,
  defaultLocationSlug = "",
}: {
  locations: LocationData[];
  defaultLocationSlug?: string;
}) {
  const [customerName, setCustomerName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventDateTime, setEventDateTime] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [preferredLocationSlug, setPreferredLocationSlug] = useState(
    defaultLocationSlug || locations[0]?.slug || ""
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const locParam =
      defaultLocationSlug ||
      new URLSearchParams(window.location.search).get("location") ||
      "";
    if (locParam && locations.some((l) => l.slug === locParam)) {
      setPreferredLocationSlug(locParam);
    }
  }, [defaultLocationSlug, locations]);
  const [serviceType, setServiceType] = useState("Pickup");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [mountedAt] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    type: "success" | "error";
    message: string;
    detail?: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch("/api/catering-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          companyName,
          email,
          phone,
          eventDateTime,
          guestCount,
          serviceType,
          preferredLocationSlug,
          notes,
          website,
          submittedAt: mountedAt,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        emailDispatched?: boolean;
        emailStatusNote?: string;
      };

      if (!res.ok) {
        setResult({
          type: "error",
          message: data.error || "Unable to submit your inquiry.",
        });
      } else {
        setResult({
          type: "success",
          message:
            "Thank you! Your catering inquiry has been received. Our team will follow up shortly.",
        });
        setCustomerName("");
        setCompanyName("");
        setEmail("");
        setPhone("");
        setEventDateTime("");
        setGuestCount("");
        setNotes("");
      }
    } catch {
      setResult({
        type: "error",
        message: "Network error while submitting your inquiry.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      id="inquiry-form"
      onSubmit={handleSubmit}
      className="scroll-mt-24 border border-[#D8CFC0] bg-white p-6 sm:p-8"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
        Catering Request
      </p>
      <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917]">
        Inquire About Group & Corporate Catering
      </h2>
      <p className="mt-2 text-sm text-[#57534E]">
        Available across all five Manhattan locations. Share your event
        details and pickup or delivery preference below and our team will respond
        promptly.
      </p>

      <div aria-hidden="true" className="hidden">
        <label htmlFor="cat-website">Website</label>
        <input
          id="cat-website"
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
          className={`mt-6 flex items-start gap-3 border p-4 text-sm ${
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
          <div>
            <p className="font-semibold">{result.message}</p>
            {result.detail && <p className="mt-1 text-xs">{result.detail}</p>}
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="cat-name"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Customer Name *
          </label>
          <input
            id="cat-name"
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="focus-ring mt-1.5 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="cat-company"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Company / Organization
          </label>
          <input
            id="cat-company"
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="focus-ring mt-1.5 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="cat-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Email Address *
          </label>
          <input
            id="cat-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="focus-ring mt-1.5 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="cat-phone"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Phone Number *
          </label>
          <input
            id="cat-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="focus-ring mt-1.5 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="cat-datetime"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Event Date & Time *
          </label>
          <input
            id="cat-datetime"
            type="datetime-local"
            required
            value={eventDateTime}
            onChange={(e) => setEventDateTime(e.target.value)}
            className="focus-ring mt-1.5 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="cat-guests"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Number of Guests *
          </label>
          <input
            id="cat-guests"
            type="number"
            min={5}
            required
            placeholder="e.g., 25"
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            className="focus-ring mt-1.5 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="cat-location"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Preferred Manhattan Location *
          </label>
          <select
            id="cat-location"
            value={preferredLocationSlug}
            onChange={(e) => setPreferredLocationSlug(e.target.value)}
            className="focus-ring mt-1.5 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          >
            {locations.map((loc) => (
              <option key={loc.slug} value={loc.slug}>
                {loc.name} — {loc.address}
              </option>
            ))}
            <option value="any">Any / Nearest Manhattan Location</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="cat-service-type"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Pickup / Delivery Preference *
          </label>
          <select
            id="cat-service-type"
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
            className="focus-ring mt-1.5 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          >
            <option value="Pickup">Store Pickup</option>
            <option value="Delivery">Manhattan Delivery</option>
            <option value="Flexible">Open to Pickup or Delivery</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="cat-notes"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Additional Requirements
          </label>
          <textarea
            id="cat-notes"
            rows={4}
            placeholder="Dietary preferences, delivery instructions, setup notes, or desired menu categories..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="focus-ring mt-1.5 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>
      </div>

      <div className="mt-6">
        <button
          type="submit"
          disabled={submitting}
          className="focus-ring inline-flex items-center justify-center bg-[#8B1E1E] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#6C1414] disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit Catering Inquiry"}
        </button>
      </div>
    </form>
  );
}
