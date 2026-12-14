"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Download,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import type { CustomerRecord } from "@/lib/types";

interface CustomersApiResponse {
  customers: CustomerRecord[];
  total: number;
  filteredTotal: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: {
    total: number;
    emailOptIn: number;
    smsOptIn: number;
    withPoints: number;
  };
}

export function CustomersCrmTab({
  isEphemeralServerless,
}: {
  isEphemeralServerless?: boolean;
}) {
  const [data, setData] = useState<CustomersApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "email" | "sms" | "points">(
    "all"
  );
  const [page, setPage] = useState(1);
  const [importing, setImporting] = useState(false);
  const [importMode, setImportMode] = useState<"merge" | "replace">("merge");
  const [statusMsg, setStatusMsg] = useState("");

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newFollowEmail, setNewFollowEmail] = useState(true);
  const [newFollowSms, setNewFollowSms] = useState(false);
  const [newPoints, setNewPoints] = useState("0");

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        filter,
        page: String(page),
        limit: "50",
      });
      const res = await fetch(`/api/cms/customers?${params.toString()}`);
      if (res.ok) {
        const json = (await res.json()) as CustomersApiResponse;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, [q, filter, page]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const sendCsvBatch = async (
    blob: Blob,
    filename: string,
    mode: string
  ): Promise<{ importedCount: number; totalCustomers: number }> => {
    const fd = new FormData();
    fd.set("file", blob, filename);
    fd.set("mode", mode);
    const res = await fetch("/api/cms/customers", {
      method: "POST",
      body: fd,
    });
    const rawText = await res.text();
    let json: {
      ok?: boolean;
      importedCount?: number;
      totalCustomers?: number;
      error?: string;
    } = {};
    try {
      json = JSON.parse(rawText);
    } catch {
      json = {};
    }
    if (!res.ok) {
      throw new Error(
        json.error || `CSV import failed (HTTP ${res.status}).`
      );
    }
    return {
      importedCount: json.importedCount ?? 0,
      totalCustomers: json.totalCustomers ?? 0,
    };
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setStatusMsg("");
    try {
      if (file.size > 3.5 * 1024 * 1024) {
        const text = await file.text();
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length < 2) {
          throw new Error("CSV file appears empty or missing header row.");
        }
        const header = lines[0];
        const maxChunkBytes = 2_500_000;
        const chunks: string[] = [];
        let currentRows: string[] = [];
        let currentBytes = header.length + 1;
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i];
          if (
            currentRows.length > 0 &&
            currentBytes + line.length + 1 > maxChunkBytes
          ) {
            chunks.push([header, ...currentRows].join("\n"));
            currentRows = [];
            currentBytes = header.length + 1;
          }
          currentRows.push(line);
          currentBytes += line.length + 1;
        }
        if (currentRows.length > 0) {
          chunks.push([header, ...currentRows].join("\n"));
        }

        let totalImported = 0;
        let finalTotal = 0;
        for (let cIdx = 0; cIdx < chunks.length; cIdx++) {
          setStatusMsg(
            `Importing batch ${cIdx + 1} of ${chunks.length}...`
          );
          const batchMode = cIdx === 0 ? importMode : "merge";
          const res = await sendCsvBatch(
            new Blob([chunks[cIdx]], { type: "text/csv" }),
            file.name,
            batchMode
          );
          totalImported += res.importedCount;
          finalTotal = res.totalCustomers;
        }
        setStatusMsg(
          `Imported ${totalImported.toLocaleString()} rows (${finalTotal.toLocaleString()} total contacts stored).`
        );
      } else {
        const res = await sendCsvBatch(file, file.name, importMode);
        setStatusMsg(
          `Imported ${res.importedCount.toLocaleString()} rows (${res.totalCustomers.toLocaleString()} total contacts stored).`
        );
      }
      setPage(1);
      await fetchCustomers();
    } catch (err) {
      setStatusMsg(
        err instanceof Error
          ? err.message
          : "Network error during CSV import."
      );
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  };

  const handleAddSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/cms/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        email: newEmail,
        phone: newPhone,
        followingEmail: newFollowEmail,
        followingSms: newFollowSms,
        pointsRemaining: Number(newPoints || 0),
      }),
    });
    if (res.ok) {
      setNewName("");
      setNewEmail("");
      setNewPhone("");
      setNewPoints("0");
      setStatusMsg("Added customer record.");
      setPage(1);
      await fetchCustomers();
    } else {
      const err = (await res.json()) as { error?: string };
      setStatusMsg(err.error || "Could not add contact.");
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/cms/customers?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await fetchCustomers();
    }
  };

  const exportUrl = `/api/cms/customers?format=csv&filter=${encodeURIComponent(
    filter
  )}&q=${encodeURIComponent(q)}`;

  return (
    <div className="space-y-6">
      {isEphemeralServerless && (
        <div className="border border-[#B88E44]/50 bg-[#FAF3E3] p-4 text-xs text-[#7C591A]">
          <strong>Cloud Storage Note:</strong> On serverless hosting without a
          connected database, uploaded customer lists are stored only for the
          active instance. You can import, segment, and export CSV files here at
          any time.
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-[#D8CFC0] bg-white p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#78716C]">
            <Users className="h-3.5 w-3.5 text-[#8B1E1E]" /> Total Customers
          </p>
          <p className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917]">
            {(data?.stats.total ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="border border-[#D8CFC0] bg-white p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#78716C]">
            <Mail className="h-3.5 w-3.5 text-[#8B1E1E]" /> Email Opt-Ins
          </p>
          <p className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917]">
            {(data?.stats.emailOptIn ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="border border-[#D8CFC0] bg-white p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#78716C]">
            <MessageSquare className="h-3.5 w-3.5 text-[#8B1E1E]" /> SMS Opt-Ins
          </p>
          <p className="mt-2 font-serif-display text-3xl font-semibold text-[#1C1917]">
            {(data?.stats.smsOptIn ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="border border-[#D8CFC0] bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
            With Loyalty Points
          </p>
          <p className="mt-2 font-serif-display text-3xl font-semibold text-[#8B1E1E]">
            {(data?.stats.withPoints ?? 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* CSV Import + Add Single Contact */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-[#D8CFC0] bg-white p-6 space-y-4">
          <h2 className="font-serif-display text-2xl font-semibold">
            Import Customer CSV
          </h2>
          <p className="text-xs text-[#57534E]">
            Supports your SpotHopper/POS export format (<code>Name, Email, Phone, Created, Last Ordered On, Following Email, Following SMS, Points Remaining</code>) up to 15 MB (~100k rows).
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="radio"
                name="csvMode"
                checked={importMode === "merge"}
                onChange={() => setImportMode("merge")}
              />
              Merge &amp; deduplicate by email/phone
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="radio"
                name="csvMode"
                checked={importMode === "replace"}
                onChange={() => setImportMode("replace")}
              />
              Replace existing list
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 bg-[#8B1E1E] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#6C1414]">
              <Upload className="h-3.5 w-3.5" />
              {importing ? "Importing CSV..." : "Upload CSV File"}
              <input
                type="file"
                accept=".csv,text/csv"
                disabled={importing}
                onChange={handleCsvUpload}
                className="sr-only"
              />
            </label>
            <a
              href={exportUrl}
              className="inline-flex items-center gap-2 border border-[#1C1917] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#1C1917] hover:bg-[#1C1917] hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              Export Filtered CSV
            </a>
          </div>
          {statusMsg && (
            <p className="text-xs font-medium text-[#2F6B48]">{statusMsg}</p>
          )}
        </div>

        <form
          onSubmit={handleAddSingle}
          className="border border-[#D8CFC0] bg-white p-6 space-y-3"
        >
          <h2 className="font-serif-display text-2xl font-semibold">
            Add Customer Contact
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              placeholder="Full name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-xs"
            />
            <input
              type="email"
              placeholder="Email address"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-xs"
            />
            <input
              type="tel"
              placeholder="Phone number"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={newFollowEmail}
                  onChange={(e) => setNewFollowEmail(e.target.checked)}
                />
                Email Opt-In
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={newFollowSms}
                  onChange={(e) => setNewFollowSms(e.target.checked)}
                />
                SMS Opt-In
              </label>
              <label className="inline-flex items-center gap-1.5">
                Points:
                <input
                  type="number"
                  value={newPoints}
                  onChange={(e) => setNewPoints(e.target.value)}
                  className="w-16 border border-[#D8CFC0] bg-[#FAF7F2] px-2 py-1 text-xs"
                />
              </label>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1 bg-[#1C1917] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#8B1E1E]"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
        </form>
      </div>

      {/* Search, Filter & Paginated Table */}
      <div className="border border-[#D8CFC0] bg-white p-6 space-y-4">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: "All Contacts" },
                { id: "email", label: "Email Subscribers" },
                { id: "sms", label: "SMS Subscribers" },
                { id: "points", label: "Points > 0" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFilter(f.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-semibold ${
                  filter === f.id
                    ? "bg-[#8B1E1E] text-white"
                    : "border border-[#E4DBCD] bg-[#FAF7F2] text-[#44403C]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-64">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]" />
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name, email, or phone..."
                className="w-full border border-[#D8CFC0] bg-[#FAF7F2] py-1.5 pl-8 pr-3 text-xs"
              />
            </div>
            <button
              type="button"
              onClick={fetchCustomers}
              className="border border-[#D8CFC0] p-2 text-xs hover:bg-[#FAF7F2]"
              title="Refresh list"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#E4DBCD]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E4DBCD] bg-[#FAF7F2] text-[11px] uppercase tracking-wider text-[#57534E]">
              <tr>
                <th className="px-3 py-2.5">Name</th>
                <th className="px-3 py-2.5">Email</th>
                <th className="px-3 py-2.5">Phone</th>
                <th className="px-3 py-2.5">Last Order</th>
                <th className="px-3 py-2.5">Email / SMS</th>
                <th className="px-3 py-2.5 text-right">Points</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE8DC]">
              {!data || data.customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#78716C]">
                    {loading
                      ? "Loading customer directory..."
                      : "No customer records loaded yet. Upload your CSV file above to import."}
                  </td>
                </tr>
              ) : (
                data.customers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="px-3 py-2 font-medium text-[#1C1917]">
                      {c.name || "—"}
                    </td>
                    <td className="px-3 py-2 text-[#44403C]">{c.email || "—"}</td>
                    <td className="px-3 py-2 text-[#44403C]">{c.phone || "—"}</td>
                    <td className="px-3 py-2 text-[#78716C]">
                      {c.lastOrderedOn || c.created || "—"}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`mr-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          c.followingEmail
                            ? "bg-[#EFF7F2] text-[#1D4730]"
                            : "bg-[#F2EBE0] text-[#78716C]"
                        }`}
                      >
                        Email: {c.followingEmail ? "Yes" : "No"}
                      </span>
                      <span
                        className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          c.followingSms
                            ? "bg-[#EFF7F2] text-[#1D4730]"
                            : "bg-[#F2EBE0] text-[#78716C]"
                        }`}
                      >
                        SMS: {c.followingSms ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right font-semibold text-[#8B1E1E]">
                      {c.pointsRemaining}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(c.id)}
                        className="text-[#78716C] hover:text-[#8B1E1E]"
                        title="Remove contact"
                      >
                        <Trash2 className="inline h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.filteredTotal > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
            <p>
              Showing page {data.page} of {data.totalPages} (
              {data.filteredTotal.toLocaleString()} matching records)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="border border-[#D8CFC0] px-3 py-1 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="border border-[#D8CFC0] px-3 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
