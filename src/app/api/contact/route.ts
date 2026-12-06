import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import {
  getPublishedContent,
  listContactInquiries,
  saveContactInquiry,
} from "@/lib/cms-store";
import {
  dispatchNotificationEmail,
  isSpamSubmission,
} from "@/lib/email-and-spam";
import type { ContactInquiry } from "@/lib/types";

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const inquiries = await listContactInquiries();
  return NextResponse.json({ inquiries });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      preferredLocationSlug?: string;
      subject?: string;
      message?: string;
      website?: string;
      submittedAt?: number;
    };

    if (isSpamSubmission(body)) {
      return NextResponse.json({
        ok: true,
        emailDispatched: false,
        emailStatusNote: "Received.",
      });
    }

    const name = (body.name || "").trim();
    const email = (body.email || "").trim();
    const phone = (body.phone || "").trim();
    const preferredLocationSlug = (body.preferredLocationSlug || "").trim();
    const subject = (body.subject || "General Inquiry").trim();
    const message = (body.message || "").trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Please provide your name, email address, and message." },
        { status: 400 }
      );
    }

    const content = await getPublishedContent();
    const location = content.locations.find(
      (l) => l.slug === preferredLocationSlug
    );
    const preferredLocationName = location
      ? `${location.name} (${location.address})`
      : "General / All Manhattan Locations";

    const { emailDispatched, emailStatusNote } =
      await dispatchNotificationEmail({
        targetEmail: location?.email || content.settings.generalEmail,
        replyTo: email,
        subject: `Contact Form: ${subject} — ${name} (${preferredLocationName})`,
        text: [
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone: ${phone || "Not provided"}`,
          `Preferred Location: ${preferredLocationName}`,
          `Subject: ${subject}`,
          `Message:\n${message}`,
        ].join("\n\n"),
        inboxLabel: "Contact Inbox",
      });

    const inquiry: ContactInquiry = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      name,
      email,
      phone,
      preferredLocationSlug: location?.slug || "general",
      preferredLocationName,
      subject,
      message,
      emailDispatched,
      emailStatusNote,
    };

    await saveContactInquiry(inquiry);

    return NextResponse.json({
      ok: true,
      inquiryId: inquiry.id,
      emailDispatched,
      emailStatusNote,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to send your message." },
      { status: 500 }
    );
  }
}
