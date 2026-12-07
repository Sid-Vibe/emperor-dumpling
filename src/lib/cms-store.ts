import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { INITIAL_SITE_CONTENT } from "./default-content";
import {
  DEFAULT_CATERING_ORDER_CONFIG,
  INITIAL_CATERING_MENU_ITEMS,
} from "./catering-catalog";
import type {
  CateringInquiry,
  ContactInquiry,
  CustomerRecord,
  HiringApplication,
  PrivateEventInquiry,
  RevisionSnapshot,
  SiteContent,
} from "./types";

function withCateringDefaults(content: SiteContent): SiteContent {
  return {
    ...content,
    catering: {
      ...content.catering,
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
  return process.env.VERCEL === "1" && !process.env.DATA_DIR;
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

export async function getPublishedContent(): Promise<SiteContent> {
  await ensureSeeded();
  const p = getPaths();
  return withCateringDefaults(
    (await readJsonFile<SiteContent>(p.publishedPath)) ?? INITIAL_SITE_CONTENT
  );
}

export async function getDraftContent(): Promise<SiteContent> {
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
  const p = getPaths();
  const updated: SiteContent = {
    ...nextContent,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonAtomic(p.draftPath, updated);
  return updated;
}

export async function publishDraftContent(
  note = "Published from Admin CMS"
): Promise<{ published: SiteContent; snapshotId: string }> {
  await ensureSeeded();
  const p = getPaths();
  const currentPublished = await getPublishedContent();
  const draft = await getDraftContent();

  // Save previous published state to history before overwriting
  const snapshotId = `${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
  const snapshot: RevisionSnapshot = {
    id: snapshotId,
    createdAt: new Date().toISOString(),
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

  const nextPublished: SiteContent = {
    ...draft,
    version: (currentPublished.version || 1) + 1,
    updatedAt: new Date().toISOString(),
  };

  await writeJsonAtomic(p.publishedPath, nextPublished);
  await writeJsonAtomic(p.draftPath, nextPublished);

  return { published: nextPublished, snapshotId };
}

export async function listHistorySnapshots(): Promise<
  Array<{ id: string; createdAt: string; note: string; version: number }>
> {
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
  const p = getPaths();
  const safeId = path.basename(snapshotId).replace(/[^a-zA-Z0-9-]/g, "");
  const snap = await readJsonFile<RevisionSnapshot>(
    path.join(p.historyDir, `${safeId}.json`)
  );
  if (!snap?.content) return null;
  return saveDraftContent(snap.content);
}

export async function getUploadsList(): Promise<
  Array<{ filename: string; url: string; sizeBytes: number; uploadedAt: string }>
> {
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
  const p = getPaths();
  const ext = path.extname(originalName).toLowerCase() || ".jpg";
  const allowedExts = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg", ".avif"]);
  const safeExt = allowedExts.has(ext) ? ext : ".jpg";
  const baseName = path
    .basename(originalName, path.extname(originalName))
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40) || "image";
  const filename = `${Date.now()}-${baseName}${safeExt}`;
  await fs.writeFile(path.join(p.uploadsDir, filename), buffer);
  return {
    filename,
    url: `/api/media/${encodeURIComponent(filename)}`,
  };
}

export async function deleteUploadedImage(filename: string): Promise<boolean> {
  await ensureSeeded();
  const p = getPaths();
  const safeName = path.basename(filename);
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
  await ensureSeeded();
  const p = getPaths();
  const safeName = path.basename(filename);
  const fullPath = path.join(p.uploadsDir, safeName);
  try {
    const buffer = await fs.readFile(fullPath);
    const ext = path.extname(safeName).toLowerCase();
    const contentTypeMap: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
      ".svg": "image/svg+xml",
      ".avif": "image/avif",
    };
    return {
      buffer,
      contentType: contentTypeMap[ext] || "application/octet-stream",
    };
  } catch {
    return null;
  }
}

export async function listCateringInquiries(): Promise<CateringInquiry[]> {
  await ensureSeeded();
  const p = getPaths();
  const items = await readJsonFile<CateringInquiry[]>(p.inquiriesPath);
  return Array.isArray(items) ? items : [];
}

export async function saveCateringInquiry(
  inquiry: CateringInquiry
): Promise<void> {
  await ensureSeeded();
  const p = getPaths();
  const existing = await listCateringInquiries();
  const updated = [inquiry, ...existing].slice(0, 200);
  await writeJsonAtomic(p.inquiriesPath, updated);
}

export async function listPrivateEventInquiries(): Promise<
  PrivateEventInquiry[]
> {
  await ensureSeeded();
  const p = getPaths();
  const items = await readJsonFile<PrivateEventInquiry[]>(p.privateEventsPath);
  return Array.isArray(items) ? items : [];
}

export async function savePrivateEventInquiry(
  inquiry: PrivateEventInquiry
): Promise<void> {
  await ensureSeeded();
  const p = getPaths();
  const existing = await listPrivateEventInquiries();
  const updated = [inquiry, ...existing].slice(0, 200);
  await writeJsonAtomic(p.privateEventsPath, updated);
}

export async function listHiringApplications(): Promise<HiringApplication[]> {
  await ensureSeeded();
  const p = getPaths();
  const items = await readJsonFile<HiringApplication[]>(p.hiringPath);
  return Array.isArray(items) ? items : [];
}

export async function saveHiringApplication(
  application: HiringApplication
): Promise<void> {
  await ensureSeeded();
  const p = getPaths();
  const existing = await listHiringApplications();
  const updated = [application, ...existing].slice(0, 300);
  await writeJsonAtomic(p.hiringPath, updated);
}

export async function saveResumeFile(
  originalName: string,
  buffer: Buffer
): Promise<{ filename: string; url: string }> {
  await ensureSeeded();
  const p = getPaths();
  const ext = path.extname(originalName).toLowerCase() || ".pdf";
  const allowed = new Set([".pdf", ".doc", ".docx", ".txt"]);
  const safeExt = allowed.has(ext) ? ext : ".pdf";
  const base =
    path
      .basename(originalName, path.extname(originalName))
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 40) || "resume";
  const filename = `${Date.now()}-${base}${safeExt}`;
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
  const p = getPaths();
  const safeName = path.basename(filename);
  const fullPath = path.join(p.resumesDir, safeName);
  try {
    const buffer = await fs.readFile(fullPath);
    const ext = path.extname(safeName).toLowerCase();
    const map: Record<string, string> = {
      ".pdf": "application/pdf",
      ".doc": "application/msword",
      ".docx":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ".txt": "text/plain; charset=utf-8",
    };
    return {
      buffer,
      contentType: map[ext] || "application/octet-stream",
    };
  } catch {
    return null;
  }
}

export async function listContactInquiries(): Promise<ContactInquiry[]> {
  await ensureSeeded();
  const p = getPaths();
  const items = await readJsonFile<ContactInquiry[]>(p.contactPath);
  return Array.isArray(items) ? items : [];
}

export async function saveContactInquiry(
  inquiry: ContactInquiry
): Promise<void> {
  await ensureSeeded();
  const p = getPaths();
  const existing = await listContactInquiries();
  const updated = [inquiry, ...existing].slice(0, 300);
  await writeJsonAtomic(p.contactPath, updated);
}

export async function readAllCustomers(): Promise<CustomerRecord[]> {
  await ensureSeeded();
  const p = getPaths();
  const items = await readJsonFile<CustomerRecord[]>(p.customersPath);
  return Array.isArray(items) ? items : [];
}

export async function writeAllCustomers(
  records: CustomerRecord[]
): Promise<void> {
  await ensureSeeded();
  const p = getPaths();
  const tmpPath = `${p.customersPath}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(records), "utf8");
  await fs.rename(tmpPath, p.customersPath);
}
