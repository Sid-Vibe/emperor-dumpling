import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import {
  deleteUploadedImage,
  getUploadsList,
  saveUploadedImage,
} from "@/lib/cms-store";

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

async function getBuiltInAssets(): Promise<
  Array<{
    filename: string;
    url: string;
    sizeBytes: number;
    uploadedAt: string;
    isBuiltIn?: boolean;
  }>
> {
  try {
    const manifestPath = path.join(
      process.cwd(),
      "public",
      "assets",
      "manifest.json"
    );
    const raw = await fs.readFile(manifestPath, "utf8");
    const parsed = JSON.parse(raw) as {
      logo?: string;
      items?: Array<{ title: string; folder: string; url: string; bytes: number }>;
    };
    const assets: Array<{
      filename: string;
      url: string;
      sizeBytes: number;
      uploadedAt: string;
      isBuiltIn?: boolean;
    }> = [];
    if (parsed.logo) {
      assets.push({
        filename: "Official Logo (logo.png)",
        url: parsed.logo,
        sizeBytes: 0,
        uploadedAt: "2026-12-02T00:00:00.000Z",
        isBuiltIn: true,
      });
    }
    for (const item of parsed.items || []) {
      assets.push({
        filename: `${item.folder}: ${item.title}`,
        url: item.url,
        sizeBytes: item.bytes,
        uploadedAt: "2026-12-02T00:00:00.000Z",
        isBuiltIn: true,
      });
    }

    // Storefront photos
    const storesDir = path.join(process.cwd(), "public", "assets", "stores");
    const storeFiles = await fs.readdir(storesDir).catch(() => []);
    for (const fname of storeFiles) {
      assets.push({
        filename: `Storefront: ${fname}`,
        url: `/assets/stores/${fname}`,
        sizeBytes: 0,
        uploadedAt: "2026-12-02T00:00:00.000Z",
        isBuiltIn: true,
      });
    }

    // Also include curated SpotHopper interior/exterior/catering/drinks photos
    const spotDir = path.join(process.cwd(), "public", "assets", "spothopper");
    const spotFolders = await fs.readdir(spotDir).catch(() => []);
    for (const sub of spotFolders) {
      const subPath = path.join(spotDir, sub);
      const files = await fs.readdir(subPath).catch(() => []);
      for (const fname of files) {
        assets.push({
          filename: `Gallery (${sub}): ${fname}`,
          url: `/assets/spothopper/${sub}/${fname}`,
          sizeBytes: 0,
          uploadedAt: "2026-12-02T00:00:00.000Z",
          isBuiltIn: true,
        });
      }
    }
    return assets;
  } catch {
    return [];
  }
}

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [customUploads, builtInAssets] = await Promise.all([
    getUploadsList(),
    getBuiltInAssets(),
  ]);
  return NextResponse.json({ files: [...customUploads, ...builtInAssets] });
}

export async function POST(request: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image exceeds 8 MB size limit." },
        { status: 400 }
      );
    }
    const allowedMime = new Set([
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/svg+xml",
      "image/avif",
    ]);
    if (file.type && !allowedMime.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WebP, AVIF, and SVG images are supported." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const saved = await saveUploadedImage(
      file.name,
      Buffer.from(arrayBuffer)
    );
    return NextResponse.json(saved);
  } catch {
    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const filename = searchParams.get("filename");
  if (!filename) {
    return NextResponse.json({ error: "Missing filename." }, { status: 400 });
  }
  const ok = await deleteUploadedImage(filename);
  return NextResponse.json({ ok });
}
