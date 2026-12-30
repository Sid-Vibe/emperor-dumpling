import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { revalidateTag, unstable_cache } from "next/cache";
import { INITIAL_SITE_CONTENT } from "./default-content";
import {
  DEFAULT_CATERING_ORDER_CONFIG,
  INITIAL_CATERING_MENU_ITEMS,
} from "./catering-catalog";
import { getPostgresPool, isPostgresConfigured } from "./db";
import type {
  CateringInquiry,
  ContactInquiry,
  CustomerRecord,
  HiringApplication,
  PrivateEventInquiry,
  RevisionSnapshot,
  SiteContent,
} from "./types";

let cmsSchemaReady = false;
let cmsSeededInProcess = false;
let lastKnownPublished: SiteContent | null = null;

const UPLOAD_MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
};

const RESUME_MIME_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".txt": "text/plain; charset=utf-8",
};

function getMimeType(
  filename: string,
  map: Record<string, string>
): string {
  const ext = path.extname(filename).toLowerCase();
  return map[ext] || "application/octet-stream";
}

function sanitizeSafeFilename(
  originalName: string,
  allowedExts: Set<string>,
  defaultExt: string,
  fallbackBase: string
): string {
  const ext = path.extname(originalName).toLowerCase() || defaultExt;
  const safeExt = allowedExts.has(ext) ? ext : defaultExt;
  const base =
    path
      .basename(originalName, path.extname(originalName))
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 40) || fallbackBase;
  return `${Date.now()}-${base}${safeExt}`;
}

const LEGACY_SEO_DEFAULTS = {
  defaultSeoTitle:
    "Emperor Dumpling | Housemade Dumplings & Chinese Fast-Casual in Manhattan, NYC",
  defaultSeoDescription:
    "Discover Housemade Dumplings, soup noodles, rice bowls, and customizable lunch boxes across five Manhattan NYC locations: Times Square, Herald Square, Chelsea, Midtown East, and Upper East Side.",
  storySeoTitle:
    "Our Story | Housemade Dumplings in Manhattan | Emperor Dumpling",
  cateringSeoTitle:
    "Chinese Catering Manhattan NYC | Corporate Lunches & Events | Emperor Dumpling",
  locationSeoTitles: {
    "times-square":
      "Times Square (688 8th Ave) | Housemade Dumplings NYC | Emperor Dumpling",
    "herald-square":
      "Herald Square (820 6th Ave) | Dumplings Near Herald Square | Emperor Dumpling",
    chelsea: "Chelsea (293 7th Ave) | Dumplings Chelsea NYC | Emperor Dumpling",
    "midtown-east":
      "Midtown East (685 3rd Ave) | Chinese Lunch Midtown Manhattan | Emperor Dumpling",
    "upper-east-side":
      "Upper East Side (1396 Madison Ave) | Chinese Food Upper East Side | Emperor Dumpling",
  } as Record<string, string>,
  heroHeadline: "Housemade Dumplings. Authentic Chinese Flavors.",
  timesSquareSeoTitlePrev:
    "Chinese Restaurant Near Times Square | Emperor Dumpling",
  timesSquareIntroPrev:
    "Emperor Dumpling Times Square is at 688 8th Ave, in the Theater District near Broadway and Midtown West. We're open daily from 10:00 AM to midnight, so you can stop by for lunch, before a show or after one. Order housemade dumplings, soup noodles, rice bowls and build-your-own lunch boxes, and get a free drink with our lunch special. Dine in, take out, or order online for delivery. Our private upstairs room hosts birthdays, family celebrations, corporate mixers and pre-theater dinners, and we cater for offices, theaters and group orders around Midtown West.",
};

function withCateringDefaults(content: SiteContent): SiteContent {
  const defaultLocationsBySlug = new Map(
    INITIAL_SITE_CONTENT.locations.map((loc) => [loc.slug, loc])
  );

  const settings = {
    ...content.settings,
    defaultSeoTitle:
      !content.settings.defaultSeoTitle?.trim() ||
      content.settings.defaultSeoTitle === LEGACY_SEO_DEFAULTS.defaultSeoTitle
        ? INITIAL_SITE_CONTENT.settings.defaultSeoTitle
        : content.settings.defaultSeoTitle,
    defaultSeoDescription:
      !content.settings.defaultSeoDescription?.trim() ||
      content.settings.defaultSeoDescription ===
        LEGACY_SEO_DEFAULTS.defaultSeoDescription
        ? INITIAL_SITE_CONTENT.settings.defaultSeoDescription
        : content.settings.defaultSeoDescription,
  };

  const story = {
    ...content.story,
    seoTitle:
      !content.story.seoTitle?.trim() ||
      content.story.seoTitle === LEGACY_SEO_DEFAULTS.storySeoTitle
        ? INITIAL_SITE_CONTENT.story.seoTitle
        : content.story.seoTitle,
  };

  const homepage = {
    ...content.homepage,
    heroHeadline:
      !content.homepage.heroHeadline?.trim() ||
      content.homepage.heroHeadline === LEGACY_SEO_DEFAULTS.heroHeadline
        ? INITIAL_SITE_CONTENT.homepage.heroHeadline
        : content.homepage.heroHeadline,
  };

  const locations = content.locations.map((loc) => {
    const defaultLoc = defaultLocationsBySlug.get(loc.slug);
    if (!defaultLoc) return loc;

    const legacyTitle = LEGACY_SEO_DEFAULTS.locationSeoTitles[loc.slug];
    let updated = {
      ...loc,
      introParagraph: loc.introParagraph?.trim()
        ? loc.introParagraph
        : defaultLoc.introParagraph,
      seoTitle:
        !loc.seoTitle?.trim() || (legacyTitle && loc.seoTitle === legacyTitle)
          ? defaultLoc.seoTitle
          : loc.seoTitle,
    };

    if (loc.slug === "times-square") {
      if (updated.seoTitle === LEGACY_SEO_DEFAULTS.timesSquareSeoTitlePrev) {
        updated = { ...updated, seoTitle: defaultLoc.seoTitle };
      }
      if (
        !updated.introParagraph?.trim() ||
        updated.introParagraph === LEGACY_SEO_DEFAULTS.timesSquareIntroPrev
      ) {
        updated = { ...updated, introParagraph: defaultLoc.introParagraph };
      }
    }

    if (
      loc.slug === "herald-square" &&
      (loc.hours === "Daily 10:30 AM – 9:15 PM" ||
        loc.hours === "Daily 10:30 AM - 9:15 PM")
    ) {
      updated = { ...updated, hours: defaultLoc.hours };
    }

    if (loc.slug === "midtown-east") {
      if (
        loc.hours === "Mon–Fri 10:30 AM – 9:00 PM · Sat–Sun 10:30 AM – 8:30 PM"
      ) {
        updated = { ...updated, hours: defaultLoc.hours };
      }
      if (loc.address.trim() === "685 3rd Ave") {
        updated = { ...updated, address: defaultLoc.address };
      }
      if (
        loc.storePhotoAlt ===
        "Emperor Dumpling Midtown East storefront at 685 3rd Ave"
      ) {
        updated = { ...updated, storePhotoAlt: defaultLoc.storePhotoAlt };
      }
      if (
        loc.seoDescription ===
        "Order online from Emperor Dumpling Midtown East at 685 3rd Ave, New York, NY 10017. Housemade Dumplings, lunch specials, and corporate catering."
      ) {
        updated = { ...updated, seoDescription: defaultLoc.seoDescription };
      }
    }

    return updated;
  });

  return {
    ...content,
    settings,
    homepage,
    story,
    locations,
    catering: {
      ...content.catering,
      seoTitle:
        !content.catering.seoTitle?.trim() ||
        content.catering.seoTitle === LEGACY_SEO_DEFAULTS.cateringSeoTitle
          ? INITIAL_SITE_CONTENT.catering.seoTitle
          : content.catering.seoTitle,
      orderConfig: {
        ...DEFAULT_CATERING_ORDER_CONFIG,
        ...(content.catering.orderConfig || {}),
        privateEventPackages:
          content.catering.orderConfig?.privateEventPackages &&
          content.catering.orderConfig.privateEventPackages.length > 0
            ? content.catering.orderConfig.privateEventPackages
            : DEFAULT_CATERING_ORDER_CONFIG.privateEventPackages,
      },
      cateringMenu:
        content.catering.cateringMenu && content.catering.cateringMenu.length > 0
          ? content.catering.cateringMenu
          : INITIAL_CATERING_MENU_ITEMS,
    },
  };
}

function getDataDir(): string {
  if (process.env.DATA_DIR) {
    return path.resolve(process.env.DATA_DIR);
  }
  if (process.env.VERCEL === "1") {
    return path.join("/tmp", "emperor-dumpling-data");
  }
  return path.join(process.cwd(), "data");
}

export function isEphemeralServerless(): boolean {
  return (
    process.env.VERCEL === "1" &&
    !process.env.DATA_DIR &&
    !isPostgresConfigured()
  );
}

async function ensurePostgresCmsSchema(): Promise<void> {
  if (cmsSchemaReady) return;
  const db = getPostgresPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS cms_documents (
      doc_key TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await db.query(`
    CREATE TABLE IF NOT EXISTS cms_history_snapshots (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL,
      note TEXT NOT NULL,
      version INT NOT NULL,
      content JSONB NOT NULL
    );
  `);
  await db.query(`
    CREATE TABLE IF NOT EXISTS cms_files (
      category TEXT NOT NULL,
      filename TEXT NOT NULL,
      content_type TEXT NOT NULL,
      size_bytes INT NOT NULL,
      data BYTEA NOT NULL,
      uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (category, filename)
    );
  `);
  // Lock down all tables from Supabase public Data API (server uses POSTGRES_URL directly).
  await db.query(`ALTER TABLE cms_documents ENABLE ROW LEVEL SECURITY;`);
  await db.query(`ALTER TABLE cms_history_snapshots ENABLE ROW LEVEL SECURITY;`);
  await db.query(`ALTER TABLE cms_files ENABLE ROW LEVEL SECURITY;`);
  await db.query(
    `ALTER TABLE IF EXISTS catering_orders ENABLE ROW LEVEL SECURITY;`
  );
  await db.query(
    `ALTER TABLE IF EXISTS stripe_webhook_events ENABLE ROW LEVEL SECURITY;`
  );
  cmsSchemaReady = true;
}

async function pgGetDoc<T>(docKey: string): Promise<T | null> {
  const db = getPostgresPool();
  const res = await db.query<{ data: T }>(
    `SELECT data FROM cms_documents WHERE doc_key = $1 LIMIT 1`,
    [docKey]
  );
  return res.rows[0]?.data ?? null;
}

async function pgSetDoc(docKey: string, data: unknown): Promise<void> {
  const db = getPostgresPool();
  await db.query(
    `
    INSERT INTO cms_documents (doc_key, data, updated_at)
    VALUES ($1, $2::jsonb, NOW())
    ON CONFLICT (doc_key) DO UPDATE SET
      data = EXCLUDED.data,
      updated_at = NOW()
    `,
    [docKey, JSON.stringify(data)]
  );
}

function getPaths() {
  const dataDir = getDataDir();
  return {
    dataDir,
    publishedPath: path.join(dataDir, "published.json"),
    draftPath: path.join(dataDir, "draft.json"),
    historyDir: path.join(dataDir, "history"),
    uploadsDir: path.join(dataDir, "uploads"),
    resumesDir: path.join(dataDir, "resumes"),
    inquiriesPath: path.join(dataDir, "inquiries.json"),
    privateEventsPath: path.join(dataDir, "private-events.json"),
    hiringPath: path.join(dataDir, "hiring.json"),
    contactPath: path.join(dataDir, "contact.json"),
    customersPath: path.join(dataDir, "customers.json"),
  };
}

async function ensureDirs() {
  const p = getPaths();
  await fs.mkdir(p.dataDir, { recursive: true });
  await fs.mkdir(p.historyDir, { recursive: true });
  await fs.mkdir(p.uploadsDir, { recursive: true });
  await fs.mkdir(p.resumesDir, { recursive: true });
}

async function readJsonFile<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  const tmpPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmpPath, filePath);
}

export async function ensureSeeded(): Promise<void> {
  if (isPostgresConfigured()) {
    if (cmsSeededInProcess) return;
    await ensurePostgresCmsSchema();
    const db = getPostgresPool();
    const existingRes = await db.query<{ doc_key: string }>(
      `SELECT doc_key FROM cms_documents WHERE doc_key IN ('published', 'draft')`
    );
    const existingKeys = new Set(existingRes.rows.map((r) => r.doc_key));
    if (!existingKeys.has("published") || !existingKeys.has("draft")) {
      const initialJson = JSON.stringify(INITIAL_SITE_CONTENT);
      if (!existingKeys.has("published")) {
        await db.query(
          `INSERT INTO cms_documents (doc_key, data) VALUES ('published', $1::jsonb) ON CONFLICT (doc_key) DO NOTHING`,
          [initialJson]
        );
      }
      if (!existingKeys.has("draft")) {
        await db.query(
          `INSERT INTO cms_documents (doc_key, data) VALUES ('draft', $1::jsonb) ON CONFLICT (doc_key) DO NOTHING`,
          [initialJson]
        );
      }
    }
    cmsSeededInProcess = true;
    return;
  }

  await ensureDirs();
  const p = getPaths();
  const published = await readJsonFile<SiteContent>(p.publishedPath);
  if (!published) {
    await writeJsonAtomic(p.publishedPath, INITIAL_SITE_CONTENT);
  }
  const draft = await readJsonFile<SiteContent>(p.draftPath);
  if (!draft) {
    await writeJsonAtomic(
      p.draftPath,
      published ?? INITIAL_SITE_CONTENT
    );
  }
}

async function fetchPostgresPublishedUncached(): Promise<SiteContent> {
  await ensurePostgresCmsSchema();
  const existing = await pgGetDoc<SiteContent>("published");
  if (existing) {
    cmsSeededInProcess = true;
    return withCateringDefaults(existing);
  }
  await ensureSeeded();
  const seeded = await pgGetDoc<SiteContent>("published");
  return withCateringDefaults(seeded ?? INITIAL_SITE_CONTENT);
}

const getCachedPostgresPublished = unstable_cache(
  fetchPostgresPublishedUncached,
  ["cms-published-content-v3"],
  {
    tags: ["cms-published"],
    revalidate: 3600,
  }
);

export async function getPublishedContent(options?: {
  bypassCache?: boolean;
}): Promise<SiteContent> {
  if (isPostgresConfigured()) {
    try {
      const result = options?.bypassCache
        ? await fetchPostgresPublishedUncached()
        : await getCachedPostgresPublished();
      lastKnownPublished = result;
      return result;
    } catch (err) {
      console.error("[CMS] Postgres published read failed; using fallback:", err);
      return lastKnownPublished ?? withCateringDefaults(INITIAL_SITE_CONTENT);
    }
  }
  await ensureSeeded();
  const p = getPaths();
  return withCateringDefaults(
    (await readJsonFile<SiteContent>(p.publishedPath)) ?? INITIAL_SITE_CONTENT
  );
}

export async function getDraftContent(): Promise<SiteContent> {
  if (isPostgresConfigured()) {
    try {
      await ensureSeeded();
      const doc = await pgGetDoc<SiteContent>("draft");
      return withCateringDefaults(doc ?? INITIAL_SITE_CONTENT);
    } catch (err) {
      console.error("[CMS] Postgres draft read failed; using fallback:", err);
      return lastKnownPublished ?? withCateringDefaults(INITIAL_SITE_CONTENT);
    }
  }
  await ensureSeeded();
  const p = getPaths();
  return withCateringDefaults(
    (await readJsonFile<SiteContent>(p.draftPath)) ?? INITIAL_SITE_CONTENT
  );
}

export async function saveDraftContent(
  nextContent: SiteContent
): Promise<SiteContent> {
  await ensureSeeded();
  const updated: SiteContent = {
    ...nextContent,
    updatedAt: new Date().toISOString(),
  };
  if (isPostgresConfigured()) {
    await pgSetDoc("draft", updated);
    return updated;
  }
  const p = getPaths();
  await writeJsonAtomic(p.draftPath, updated);
  return updated;
}

export async function publishDraftContent(
  note = "Published from Admin CMS"
): Promise<{ published: SiteContent; snapshotId: string }> {
  await ensureSeeded();
  const currentPublished = await getPublishedContent({ bypassCache: true });
  const draft = await getDraftContent();

  // Save previous published state to history before overwriting
  const snapshotId = `${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
  const createdAt = new Date().toISOString();
  const nextPublished: SiteContent = {
    ...draft,
    version: (currentPublished.version || 1) + 1,
    updatedAt: createdAt,
  };

  if (isPostgresConfigured()) {
    const db = getPostgresPool();
    await db.query(
      `
      INSERT INTO cms_history_snapshots (id, created_at, note, version, content)
      VALUES ($1, $2, $3, $4, $5::jsonb)
      `,
      [
        snapshotId,
        createdAt,
        note,
        currentPublished.version ?? 1,
        JSON.stringify(currentPublished),
      ]
    );
    await db.query(
      `
      DELETE FROM cms_history_snapshots
      WHERE id NOT IN (
        SELECT id FROM cms_history_snapshots
        ORDER BY created_at DESC
        LIMIT 30
      )
      `
    );
    await pgSetDoc("published", nextPublished);
    await pgSetDoc("draft", nextPublished);
    lastKnownPublished = nextPublished;
    try {
      revalidateTag("cms-published", { expire: 0 });
    } catch {
      // Outside Next.js request context
    }
    return { published: nextPublished, snapshotId };
  }

  const p = getPaths();
  const snapshot: RevisionSnapshot = {
    id: snapshotId,
    createdAt,
    note,
    content: currentPublished,
  };
  await writeJsonAtomic(
    path.join(p.historyDir, `${snapshotId}.json`),
    snapshot
  );

  // Prune old snapshots beyond 30 to keep disk tidy
  const files = (await fs.readdir(p.historyDir)).sort().reverse();
  if (files.length > 30) {
    await Promise.all(
      files
        .slice(30)
        .map((file) => fs.unlink(path.join(p.historyDir, file)).catch(() => {}))
    );
  }

  await writeJsonAtomic(p.publishedPath, nextPublished);
  await writeJsonAtomic(p.draftPath, nextPublished);

  return { published: nextPublished, snapshotId };
}

export async function listHistorySnapshots(): Promise<
  Array<{ id: string; createdAt: string; note: string; version: number }>
> {
  if (isPostgresConfigured()) {
    try {
      await ensureSeeded();
      const db = getPostgresPool();
      const res = await db.query<{
        id: string;
        created_at: Date | string;
        note: string;
        version: number;
      }>(
        `SELECT id, created_at, note, version FROM cms_history_snapshots ORDER BY created_at DESC`
      );
      return res.rows.map((r) => ({
        id: r.id,
        createdAt:
          r.created_at instanceof Date
            ? r.created_at.toISOString()
            : String(r.created_at),
        note: r.note,
        version: r.version ?? 1,
      }));
    } catch (err) {
      console.error("[CMS] Postgres history read failed; using fallback:", err);
      return [];
    }
  }

  await ensureSeeded();
  const p = getPaths();
  const files = (await fs.readdir(p.historyDir))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .reverse();

  const list: Array<{
    id: string;
    createdAt: string;
    note: string;
    version: number;
  }> = [];

  for (const file of files) {
    const snap = await readJsonFile<RevisionSnapshot>(
      path.join(p.historyDir, file)
    );
    if (snap) {
      list.push({
        id: snap.id,
        createdAt: snap.createdAt,
        note: snap.note,
        version: snap.content?.version ?? 1,
      });
    }
  }
  return list;
}

export async function restoreSnapshotToDraft(
  snapshotId: string
): Promise<SiteContent | null> {
  await ensureSeeded();
  const safeId = path.basename(snapshotId).replace(/[^a-zA-Z0-9-]/g, "");
  if (isPostgresConfigured()) {
    const db = getPostgresPool();
    const res = await db.query<{ content: SiteContent }>(
      `SELECT content FROM cms_history_snapshots WHERE id = $1 LIMIT 1`,
      [safeId]
    );
    const snapContent = res.rows[0]?.content;
    if (!snapContent) return null;
    return saveDraftContent(snapContent);
  }

  const p = getPaths();
  const snap = await readJsonFile<RevisionSnapshot>(
    path.join(p.historyDir, `${safeId}.json`)
  );
  if (!snap?.content) return null;
  return saveDraftContent(snap.content);
}

export async function getUploadsList(): Promise<
  Array<{ filename: string; url: string; sizeBytes: number; uploadedAt: string }>
> {
  if (isPostgresConfigured()) {
    try {
      await ensureSeeded();
      const db = getPostgresPool();
      const res = await db.query<{
        filename: string;
        size_bytes: number;
        uploaded_at: Date | string;
      }>(
        `SELECT filename, size_bytes, uploaded_at FROM cms_files WHERE category = 'upload' ORDER BY uploaded_at DESC`
      );
      return res.rows.map((r) => ({
        filename: r.filename,
        url: `/api/media/${encodeURIComponent(r.filename)}`,
        sizeBytes: Number(r.size_bytes) || 0,
        uploadedAt:
          r.uploaded_at instanceof Date
            ? r.uploaded_at.toISOString()
            : String(r.uploaded_at),
      }));
    } catch (err) {
      console.error("[CMS] Postgres uploads read failed; using fallback:", err);
      return [];
    }
  }

  await ensureSeeded();
  const p = getPaths();
  const files = await fs.readdir(p.uploadsDir);
  const results: Array<{
    filename: string;
    url: string;
    sizeBytes: number;
    uploadedAt: string;
  }> = [];

  for (const filename of files) {
    const stat = await fs.stat(path.join(p.uploadsDir, filename)).catch(() => null);
    if (stat && stat.isFile()) {
      results.push({
        filename,
        url: `/api/media/${encodeURIComponent(filename)}`,
        sizeBytes: stat.size,
        uploadedAt: stat.mtime.toISOString(),
      });
    }
  }

  return results.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
}

export async function saveUploadedImage(
  originalName: string,
  buffer: Buffer
): Promise<{ filename: string; url: string }> {
  await ensureSeeded();
  const allowedExts = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg", ".avif"]);
  const filename = sanitizeSafeFilename(originalName, allowedExts, ".jpg", "image");

  if (isPostgresConfigured()) {
    const db = getPostgresPool();
    const contentType = getMimeType(filename, UPLOAD_MIME_TYPES);
    await db.query(
      `
      INSERT INTO cms_files (category, filename, content_type, size_bytes, data, uploaded_at)
      VALUES ('upload', $1, $2, $3, $4, NOW())
      ON CONFLICT (category, filename) DO UPDATE SET
        content_type = EXCLUDED.content_type,
        size_bytes = EXCLUDED.size_bytes,
        data = EXCLUDED.data,
        uploaded_at = NOW()
      `,
      [filename, contentType, buffer.length, buffer]
    );
    return {
      filename,
      url: `/api/media/${encodeURIComponent(filename)}`,
    };
  }

  const p = getPaths();
  await fs.writeFile(path.join(p.uploadsDir, filename), buffer);
  return {
    filename,
    url: `/api/media/${encodeURIComponent(filename)}`,
  };
}

export async function deleteUploadedImage(filename: string): Promise<boolean> {
  await ensureSeeded();
  const safeName = path.basename(filename);
  if (isPostgresConfigured()) {
    const db = getPostgresPool();
    const res = await db.query(
      `DELETE FROM cms_files WHERE category = 'upload' AND filename = $1`,
      [safeName]
    );
    return (res.rowCount ?? 0) > 0;
  }

  const p = getPaths();
  try {
    await fs.unlink(path.join(p.uploadsDir, safeName));
    return true;
  } catch {
    return false;
  }
}

export async function readUploadedImage(
  filename: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const safeName = path.basename(filename);
  if (isPostgresConfigured()) {
    try {
      await ensureSeeded();
      const db = getPostgresPool();
      const res = await db.query<{ data: Buffer; content_type: string }>(
        `SELECT data, content_type FROM cms_files WHERE category = 'upload' AND filename = $1 LIMIT 1`,
        [safeName]
      );
      const row = res.rows[0];
      if (!row) return null;
      return {
        buffer: Buffer.isBuffer(row.data) ? row.data : Buffer.from(row.data),
        contentType: row.content_type || getMimeType(safeName, UPLOAD_MIME_TYPES),
      };
    } catch (err) {
      console.error("[CMS] Postgres media read failed:", err);
      return null;
    }
  }

  await ensureSeeded();
  const p = getPaths();
  const fullPath = path.join(p.uploadsDir, safeName);
  try {
    const buffer = await fs.readFile(fullPath);
    return {
      buffer,
      contentType: getMimeType(safeName, UPLOAD_MIME_TYPES),
    };
  } catch {
    return null;
  }
}

async function listDocArray<T>(docKey: string, filePath: string): Promise<T[]> {
  if (isPostgresConfigured()) {
    try {
      await ensureSeeded();
      const items = await pgGetDoc<T[]>(docKey);
      return Array.isArray(items) ? items : [];
    } catch (err) {
      console.error(
        `[CMS] Postgres read failed for "${docKey}", using local fallback:`,
        err
      );
    }
  }
  await ensureDirs();
  const items = await readJsonFile<T[]>(filePath);
  return Array.isArray(items) ? items : [];
}

async function prependDocArray<T>(
  docKey: string,
  filePath: string,
  item: T,
  maxItems: number
): Promise<void> {
  if (isPostgresConfigured()) {
    try {
      await ensureSeeded();
      const current = await pgGetDoc<T[]>(docKey);
      const existing = Array.isArray(current) ? current : [];
      const updated = [item, ...existing].slice(0, maxItems);
      await pgSetDoc(docKey, updated);
      return;
    } catch (err) {
      console.error(
        `[CMS] Postgres inquiry write failed for "${docKey}", saving to local fallback:`,
        err
      );
    }
  }
  await ensureDirs();
  const fileItems = await readJsonFile<T[]>(filePath);
  const existing = Array.isArray(fileItems) ? fileItems : [];
  const updated = [item, ...existing].slice(0, maxItems);
  await writeJsonAtomic(filePath, updated);
}

export async function listCateringInquiries(): Promise<CateringInquiry[]> {
  return listDocArray<CateringInquiry>("inquiries", getPaths().inquiriesPath);
}

export async function saveCateringInquiry(
  inquiry: CateringInquiry
): Promise<void> {
  return prependDocArray("inquiries", getPaths().inquiriesPath, inquiry, 200);
}

export async function listPrivateEventInquiries(): Promise<
  PrivateEventInquiry[]
> {
  return listDocArray<PrivateEventInquiry>(
    "private_events",
    getPaths().privateEventsPath
  );
}

export async function savePrivateEventInquiry(
  inquiry: PrivateEventInquiry
): Promise<void> {
  return prependDocArray(
    "private_events",
    getPaths().privateEventsPath,
    inquiry,
    200
  );
}

export async function listHiringApplications(): Promise<HiringApplication[]> {
  return listDocArray<HiringApplication>("hiring", getPaths().hiringPath);
}

export async function saveHiringApplication(
  application: HiringApplication
): Promise<void> {
  return prependDocArray("hiring", getPaths().hiringPath, application, 300);
}

export async function saveResumeFile(
  originalName: string,
  buffer: Buffer
): Promise<{ filename: string; url: string }> {
  await ensureSeeded();
  const allowed = new Set([".pdf", ".doc", ".docx", ".txt"]);
  const filename = sanitizeSafeFilename(originalName, allowed, ".pdf", "resume");

  if (isPostgresConfigured()) {
    const db = getPostgresPool();
    const contentType = getMimeType(filename, RESUME_MIME_TYPES);
    await db.query(
      `
      INSERT INTO cms_files (category, filename, content_type, size_bytes, data, uploaded_at)
      VALUES ('resume', $1, $2, $3, $4, NOW())
      ON CONFLICT (category, filename) DO UPDATE SET
        content_type = EXCLUDED.content_type,
        size_bytes = EXCLUDED.size_bytes,
        data = EXCLUDED.data,
        uploaded_at = NOW()
      `,
      [filename, contentType, buffer.length, buffer]
    );
    return {
      filename,
      url: `/api/cms/resumes/${encodeURIComponent(filename)}`,
    };
  }

  const p = getPaths();
  await fs.writeFile(path.join(p.resumesDir, filename), buffer);
  return {
    filename,
    url: `/api/cms/resumes/${encodeURIComponent(filename)}`,
  };
}

export async function readResumeFile(
  filename: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  await ensureSeeded();
  const safeName = path.basename(filename);
  if (isPostgresConfigured()) {
    const db = getPostgresPool();
    const res = await db.query<{ data: Buffer; content_type: string }>(
      `SELECT data, content_type FROM cms_files WHERE category = 'resume' AND filename = $1 LIMIT 1`,
      [safeName]
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      buffer: Buffer.isBuffer(row.data) ? row.data : Buffer.from(row.data),
      contentType: row.content_type || getMimeType(safeName, RESUME_MIME_TYPES),
    };
  }

  const p = getPaths();
  const fullPath = path.join(p.resumesDir, safeName);
  try {
    const buffer = await fs.readFile(fullPath);
    return {
      buffer,
      contentType: getMimeType(safeName, RESUME_MIME_TYPES),
    };
  } catch {
    return null;
  }
}

export async function listContactInquiries(): Promise<ContactInquiry[]> {
  return listDocArray<ContactInquiry>("contact", getPaths().contactPath);
}

export async function saveContactInquiry(
  inquiry: ContactInquiry
): Promise<void> {
  return prependDocArray("contact", getPaths().contactPath, inquiry, 300);
}

export async function readAllCustomers(): Promise<CustomerRecord[]> {
  return listDocArray<CustomerRecord>("customers", getPaths().customersPath);
}

export async function writeAllCustomers(
  records: CustomerRecord[]
): Promise<void> {
  await ensureSeeded();
  if (isPostgresConfigured()) {
    await pgSetDoc("customers", records);
    return;
  }
  const p = getPaths();
  const tmpPath = `${p.customersPath}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(records), "utf8");
  await fs.rename(tmpPath, p.customersPath);
}
