import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { readAllCustomers, writeAllCustomers } from "@/lib/cms-store";
import type { CustomerRecord } from "@/lib/types";

export const maxDuration = 60;

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    if (inQuotes) {
      if (ch === '"') {
        if (csvText[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && csvText[i + 1] === "\n") i++;
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) {
        rows.push(row);
      }
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((c) => c.length > 0)) {
    rows.push(row);
  }
  return rows;
}

function parseBoolFlag(val: string | undefined): boolean {
  const normalized = (val || "").trim().toLowerCase();
  return normalized === "true" || normalized === "yes" || normalized === "1";
}

function filterCustomers(
  records: CustomerRecord[],
  q: string,
  filter: string
): CustomerRecord[] {
  const query = q.trim().toLowerCase();
  return records.filter((c) => {
    if (filter === "email" && !c.followingEmail) return false;
    if (filter === "sms" && !c.followingSms) return false;
    if (filter === "points" && !(c.pointsRemaining > 0)) return false;
    if (!query) return true;
    return (
      c.name.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query) ||
      c.phone.toLowerCase().includes(query)
    );
  });
}

function escapeCsvCell(v: string | number | boolean): string {
  const str = String(v ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const filter = searchParams.get("filter") || "all";
  const format = searchParams.get("format") || "json";

  const all = await readAllCustomers();
  const filtered = filterCustomers(all, q, filter);

  if (format === "csv") {
    const header =
      '"Name","Email","Phone","Created","Last Ordered On","Following Email","Following SMS","Points Remaining"';
    const lines = filtered.map((c) =>
      [
        c.name,
        c.email,
        c.phone,
        c.created,
        c.lastOrderedOn,
        c.followingEmail ? "true" : "false",
        c.followingSms ? "true" : "false",
        c.pointsRemaining,
      ]
        .map(escapeCsvCell)
        .join(",")
    );
    return new NextResponse([header, ...lines].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="emperor-dumpling-customers-${filter}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(100, Math.max(10, Number(searchParams.get("limit") || 50)));
  const start = (page - 1) * limit;

  let emailCount = 0;
  let smsCount = 0;
  let pointsCount = 0;
  for (const c of all) {
    if (c.followingEmail) emailCount++;
    if (c.followingSms) smsCount++;
    if (c.pointsRemaining > 0) pointsCount++;
  }

  return NextResponse.json({
    customers: filtered.slice(start, start + limit),
    total: all.length,
    filteredTotal: filtered.length,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
    stats: {
      total: all.length,
      emailOptIn: emailCount,
      smsOptIn: smsCount,
      withPoints: pointsCount,
    },
  });
}

export async function POST(request: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const fd = await request.formData();
      const file = fd.get("file");
      const mode = String(fd.get("mode") || "merge");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "No CSV file uploaded." }, { status: 400 });
      }
      if (file.size > 15 * 1024 * 1024) {
        return NextResponse.json(
          { error: "CSV file must be under 15 MB." },
          { status: 400 }
        );
      }

      const text = await file.text();
      const rows = parseCsvRows(text);
      if (rows.length < 2) {
        return NextResponse.json(
          { error: "CSV file appears empty or missing header row." },
          { status: 400 }
        );
      }

      const headers = rows[0].map((h) => h.toLowerCase());
      const idx = {
        name: headers.findIndex((h) => h.includes("name")),
        email: headers.findIndex((h) => h.includes("email") && !h.includes("follow")),
        phone: headers.findIndex((h) => h.includes("phone")),
        created: headers.findIndex((h) => h.includes("created")),
        lastOrdered: headers.findIndex((h) => h.includes("last ordered")),
        followEmail: headers.findIndex((h) => h.includes("following email")),
        followSms: headers.findIndex((h) => h.includes("following sms")),
        points: headers.findIndex((h) => h.includes("points")),
      };

      const existing = mode === "replace" ? [] : await readAllCustomers();
      const byKey = new Map<string, CustomerRecord>();
      for (const c of existing) {
        const k = (c.email || c.phone || c.id).toLowerCase();
        byKey.set(k, c);
      }

      let importedCount = 0;
      for (let r = 1; r < rows.length; r++) {
        const cols = rows[r];
        const name = (idx.name >= 0 ? cols[idx.name] : cols[0]) || "";
        const email = (idx.email >= 0 ? cols[idx.email] : cols[1]) || "";
        const phone = (idx.phone >= 0 ? cols[idx.phone] : cols[2]) || "";
        if (!name && !email && !phone) continue;

        const created = (idx.created >= 0 ? cols[idx.created] : cols[3]) || "";
        const lastOrderedOn =
          (idx.lastOrdered >= 0 ? cols[idx.lastOrdered] : cols[4]) || "";
        const followingEmail = parseBoolFlag(
          idx.followEmail >= 0 ? cols[idx.followEmail] : cols[5]
        );
        const followingSms = parseBoolFlag(
          idx.followSms >= 0 ? cols[idx.followSms] : cols[6]
        );
        const ptsRaw = idx.points >= 0 ? cols[idx.points] : cols[7];
        const pointsRemaining = Number(ptsRaw || 0) || 0;

        const key = (email || phone || `${name}-${r}`).toLowerCase();
        const prev = byKey.get(key);
        byKey.set(key, {
          id: prev?.id || crypto.randomUUID(),
          name: name || prev?.name || "Customer",
          email: email || prev?.email || "",
          phone: phone || prev?.phone || "",
          created: created || prev?.created || "",
          lastOrderedOn: lastOrderedOn || prev?.lastOrderedOn || "",
          followingEmail,
          followingSms,
          pointsRemaining,
        });
        importedCount++;
      }

      const merged = Array.from(byKey.values());
      await writeAllCustomers(merged);
      return NextResponse.json({
        ok: true,
        importedCount,
        totalCustomers: merged.length,
      });
    }

    // Add single customer JSON
    const body = (await request.json()) as Partial<CustomerRecord>;
    if (!body.name && !body.email && !body.phone) {
      return NextResponse.json(
        { error: "Provide at least a customer name, email, or phone." },
        { status: 400 }
      );
    }
    const existing = await readAllCustomers();
    const nextRecord: CustomerRecord = {
      id: crypto.randomUUID(),
      name: (body.name || "").trim(),
      email: (body.email || "").trim(),
      phone: (body.phone || "").trim(),
      created: new Date().toISOString().slice(0, 10),
      lastOrderedOn: "",
      followingEmail: Boolean(body.followingEmail),
      followingSms: Boolean(body.followingSms),
      pointsRemaining: Number(body.pointsRemaining || 0) || 0,
    };
    await writeAllCustomers([nextRecord, ...existing]);
    return NextResponse.json({ ok: true, customer: nextRecord });
  } catch (err) {
    console.error("[Customers API POST]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to save customers.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const all = await readAllCustomers();
    const next = id ? all.filter((c) => c.id !== id) : [];
    await writeAllCustomers(next);
    return NextResponse.json({ ok: true, remaining: next.length });
  } catch (err) {
    console.error("[Customers API DELETE]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to delete customers.",
      },
      { status: 500 }
    );
  }
}
