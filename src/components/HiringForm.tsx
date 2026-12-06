"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Upload } from "lucide-react";
import type { LocationData } from "@/lib/types";

const POSITIONS = ["Cashier", "Runner", "Cook", "Other"];
const AVAILABILITIES = [
  "Full-Time",
  "Part-Time",
  "Weekdays Only",
  "Evenings & Weekends",
  "Flexible",
];

export function HiringForm({ locations }: { locations: LocationData[] }) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [position, setPosition] = useState(POSITIONS[0]);
  const [preferredLocationSlug, setPreferredLocationSlug] = useState("any");
  const [availability, setAvailability] = useState(AVAILABILITIES[0]);
  const [experience, setExperience] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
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
      const fd = new FormData();
      fd.set("fullName", fullName);
      fd.set("phone", phone);
      fd.set("email", email);
      fd.set("position", position);
      fd.set("preferredLocationSlug", preferredLocationSlug);
      fd.set("availability", availability);
      fd.set("experience", experience);
      fd.set("website", website);
      fd.set("submittedAt", String(mountedAt));
      if (resumeFile) {
        fd.set("resume", resumeFile);
      }

      const res = await fetch("/api/hiring-application", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok) {
        setResult({
          type: "error",
          message: data.error || "Unable to submit your application.",
        });
      } else {
        setResult({
          type: "success",
          message:
            "Application received! Thank you for applying to Emperor Dumpling. Our store managers review applications weekly.",
        });
        setFullName("");
        setPhone("");
        setEmail("");
        setExperience("");
        setResumeFile(null);
      }
    } catch {
      setResult({
        type: "error",
        message: "Network error while submitting application.",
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
        Apply Online
      </p>
      <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917]">
        Join the Emperor Dumpling Team
      </h2>
      <p className="mt-2 text-sm text-[#57534E]">
        Complete the application form below to apply for front-of-house or
        kitchen roles across our five Manhattan storefronts.
      </p>

      <div aria-hidden="true" className="hidden">
        <label htmlFor="hire-website">Website</label>
        <input
          id="hire-website"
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
        <div className="sm:col-span-2">
          <label
            htmlFor="hire-name"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Full Name *
          </label>
          <input
            id="hire-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="hire-phone"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Phone Number *
          </label>
          <input
            id="hire-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="hire-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Email Address *
          </label>
          <input
            id="hire-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="hire-position"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Interested Position *
          </label>
          <select
            id="hire-position"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          >
            {POSITIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="hire-location"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Preferred Location *
          </label>
          <select
            id="hire-location"
            value={preferredLocationSlug}
            onChange={(e) => setPreferredLocationSlug(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          >
            <option value="any">Any Manhattan Location</option>
            {locations.map((loc) => (
              <option key={loc.slug} value={loc.slug}>
                {loc.name} — {loc.address}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="hire-availability"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Availability *
          </label>
          <select
            id="hire-availability"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          >
            {AVAILABILITIES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="hire-experience"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Previous Experience
          </label>
          <textarea
            id="hire-experience"
            rows={4}
            placeholder="Briefly share any prior restaurant, hospitality, POS cashier, or kitchen experience..."
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            className="focus-ring mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="hire-resume"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            Resume Upload (Optional · PDF or Word, max 5 MB)
          </label>
          <label
            htmlFor="hire-resume"
            className="mt-1.5 flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed border-[#CBBFA9] bg-[#FAF7F2] px-4 py-3 text-sm text-[#44403C] hover:border-[#8B1E1E]"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Upload className="h-4 w-4 shrink-0 text-[#8B1E1E]" />
              {resumeFile ? resumeFile.name : "Choose a PDF, DOC, or DOCX file"}
            </span>
            <span className="shrink-0 rounded bg-white px-2.5 py-1 text-xs font-semibold text-[#1C1917] shadow-xs">
              Browse
            </span>
          </label>
          <input
            id="hire-resume"
            type="file"
            accept=".pdf,.doc,.docx,.txt"
            onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
            className="sr-only"
          />
        </div>
      </div>

      <div className="mt-6">
        <button
          type="submit"
          disabled={submitting}
          className="focus-ring inline-flex items-center justify-center rounded-lg bg-[#8B1E1E] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#6C1414] disabled:opacity-60"
        >
          {submitting ? "Submitting Application..." : "Submit Application"}
        </button>
      </div>
    </form>
  );
}
