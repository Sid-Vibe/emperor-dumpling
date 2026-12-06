import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { readResumeFile } from "@/lib/cms-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { filename } = await context.params;
  const decoded = decodeURIComponent(filename);
  const file = await readResumeFile(decoded);
  if (!file) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return new NextResponse(new Uint8Array(file.buffer), {
    headers: {
      "Content-Type": file.contentType,
      "Content-Disposition": `attachment; filename="${decoded.replace(/"/g, "")}"`,
      "Cache-Control": "no-store",
    },
  });
}
