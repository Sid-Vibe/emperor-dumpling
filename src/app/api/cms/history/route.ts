import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import {
  listHistorySnapshots,
  restoreSnapshotToDraft,
} from "@/lib/cms-store";

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const snapshots = await listHistorySnapshots();
  return NextResponse.json({ snapshots });
}

export async function POST(request: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as { snapshotId?: string };
    if (!body.snapshotId) {
      return NextResponse.json(
        { error: "Missing snapshotId." },
        { status: 400 }
      );
    }
    const restored = await restoreSnapshotToDraft(body.snapshotId);
    if (!restored) {
      return NextResponse.json(
        { error: "Snapshot not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ draft: restored });
  } catch {
    return NextResponse.json(
      { error: "Failed to restore snapshot." },
      { status: 500 }
    );
  }
}
