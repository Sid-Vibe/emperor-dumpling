import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import {
  getPublishedContent,
  listCateringInquiries,
  saveCateringInquiry,
} from "@/lib/cms-store";
import {
  buildInquiryEmailHtml,
  clampText,
  dispatchNotificationEmail,
  isSpamSubmission,
} from "@/lib/email-and-spam";
import type { CateringInquiry } from "@/lib/types";

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const inquiries = await listCateringInquiries();
  return NextResponse.json({ inquiries });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customerName?: string;
      companyName?: string;
      email?: string;
      phone?: string;
      eventDateTime?: string;
      guestCount?: string;
      serviceType?: string;
      preferredLocationSlug?: string;
      notes?: string;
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

    const customerName = clampText(body.customerName, 120);
    const companyName = clampText(body.companyName, 160);
    const email = clampText(body.email, 160);
    const phone = clampText(body.phone, 40);
    const eventDateTime = clampText(body.eventDateTime, 120);
    const guestCount = clampText(body.guestCount, 40);
    const serviceType = clampText(body.serviceType, 60) || "Flexible";
    const preferredLocationSlug = clampText(body.preferredLocationSlug, 80);
    const notes = clampText(body.notes, 3000);

    if (!customerName || !email || !phone || !eventDateTime || !guestCount) {
      return NextResponse.json(
        {
          error:
            "Please complete your name, email, phone number, event date/time, and guest count.",
        },
        { status: 400 }
      );
    }

    const content = await getPublishedContent();
    const location = content.locations.find(
      (l) => l.slug === preferredLocationSlug
    );
    const preferredLocationName = location
      ? `${location.name} (${location.address})`
      : "Any / Nearest Manhattan Location";

    const { emailDispatched, emailStatusNote } =
      await dispatchNotificationEmail({
        targetEmail: [
          location?.email || "",
          content.catering.orderConfig?.notificationEmail1 || "",
          content.catering.orderConfig?.notificationEmail2 || "",
        ],
        replyTo: email,
        subject: `New Catering Inquiry: ${customerName} (${guestCount} guests) — ${preferredLocationName}`,
        text: [
          `Customer Name: ${customerName}`,
          `Company: ${companyName || "N/A"}`,
          `Email: ${email}`,
          `Phone: ${phone}`,
          `Event Date & Time: ${eventDateTime}`,
          `Estimated Guests: ${guestCount}`,
          `Service Preference: ${serviceType}`,
          `Preferred Location: ${preferredLocationName}`,
          `Additional Requirements: ${notes || "None"}`,
        ].join("\n"),
        html: buildInquiryEmailHtml("New Catering Inquiry", [
          ["Customer Name", customerName],
          ["Company", companyName || "N/A"],
          ["Email", email],
          ["Phone", phone],
          ["Event Date & Time", eventDateTime],
          ["Estimated Guests", guestCount],
          ["Service Preference", serviceType],
          ["Preferred Location", preferredLocationName],
          ["Additional Requirements", notes || "None"],
        ]),
        inboxLabel: "Catering Inbox",
      });

    const inquiry: CateringInquiry = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      customerName,
      companyName,
      email,
      phone,
      eventDateTime,
      guestCount,
      serviceType,
      preferredLocationSlug: location?.slug || "any",
      preferredLocationName,
      notes,
      emailDispatched,
      emailStatusNote,
    };

    await saveCateringInquiry(inquiry);

    return NextResponse.json({
      ok: true,
      inquiryId: inquiry.id,
      emailDispatched,
      emailStatusNote,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process catering inquiry." },
      { status: 500 }
    );
  }
}
