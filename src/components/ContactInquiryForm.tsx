"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { LocationData } from "@/lib/types";

export function ContactInquiryForm({
  locations,
}: {
  locations: LocationData[];
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredLocationSlug, setPreferredLocationSlug] = useState("general");
  const [subject, setSubject] = useState("Order or Menu Question");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [mountedAt] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          preferredLocationSlug,
          subject,
          message,
          website,
          submittedAt: mountedAt,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok) {
        setResult({
          type: "error",
          message: data.error || "Unable to send your message.",
        });
      } else {
        setResult({
          type: "success",
          message:
            "Thank you for contacting Emperor Dumpling! Your message has been sent and our team will reply soon.",
        });
        setName("");
        setEmail("");
        setPhone("");
        setMessage("");
      }
    } catch {
      setResult({
        type: "error",
        message: "Network error while sending your message.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#D8CFC0] bg-white p-6 shadow-xs sm:p-8"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B1E1E]">
        Send a Message
      </p>
      <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917]">
        Contact Us
      </h2>
      <p className="mt-2 text-sm text-[#57534E]">
        Have a question about menu items, takeout orders, lost items, or
        feedback for a specific Manhattan storefront? Reach out below.
      </p>

      <div aria-hidden="true" className="hidden">
        <label htmlFor="cu-website">Website</label>
        <input
          id="cu-website"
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
            htmlFor="cu-name"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Your Name *
          </label>
          <input
            id="cu-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="cu-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Email Address *
          </label>
          <input
            id="cu-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="cu-phone"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Phone Number
          </label>
          <input
            id="cu-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="cu-location"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Preferred Location
          </label>
          <select
            id="cu-location"
            value={preferredLocationSlug}
            onChange={(e) => setPreferredLocationSlug(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          >
            <option value="general">General / All Manhattan Locations</option>
            {locations.map((loc) => (
              <option key={loc.slug} value={loc.slug}>
                {loc.name} — {loc.address}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="cu-subject"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Subject *
          </label>
          <input
            id="cu-subject"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="cu-message"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Message *
          </label>
          <textarea
            id="cu-message"
            rows={5}
            required
            placeholder="How can our Manhattan team help you?"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>
      </div>

      <div className="mt-6">
        <button
          type="submit"
          disabled={submitting}
          className="focus-ring inline-flex items-center justify-center rounded-lg bg-[#8B1E1E] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#6C1414] disabled:opacity-60"
        >
          {submitting ? "Sending..." : "Send Message"}
        </button>
      </div>
    </form>
  );
}
