import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import {
  getPublishedContent,
  listPrivateEventInquiries,
  savePrivateEventInquiry,
} from "@/lib/cms-store";
import {
  buildInquiryEmailHtml,
  clampText,
  dispatchNotificationEmail,
  isSpamSubmission,
} from "@/lib/email-and-spam";
import type { PrivateEventInquiry } from "@/lib/types";

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const inquiries = await listPrivateEventInquiries();
  return NextResponse.json({ inquiries });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customerName?: string;
      email?: string;
      phone?: string;
      eventDateTime?: string;
      guestCount?: string;
      occasion?: string;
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
    const email = clampText(body.email, 160);
    const phone = clampText(body.phone, 40);
    const eventDateTime = clampText(body.eventDateTime, 120);
    const guestCount = clampText(body.guestCount, 40);
    const occasion = clampText(body.occasion, 120) || "Private Party";
    const notes = clampText(body.notes, 3000);

    if (!customerName || !email || !phone || !eventDateTime || !guestCount) {
      return NextResponse.json(
        {
          error:
            "Please complete your name, email, phone number, event date/time, and estimated guests.",
        },
        { status: 400 }
      );
    }

    const content = await getPublishedContent();
    const timesSquare = content.locations.find(
      (l) => l.slug === "times-square"
    );

    const { emailDispatched, emailStatusNote } =
      await dispatchNotificationEmail({
        targetEmail: [
          timesSquare?.email || "",
          content.catering.orderConfig?.notificationEmail1 || "",
          content.catering.orderConfig?.notificationEmail2 || "",
        ],
        replyTo: email,
        subject: `8th Ave Private Party Inquiry: ${customerName} (${occasion}, ${guestCount} guests)`,
        text: [
          `Venue: Times Square — 688 8th Avenue (2nd Floor Private Event Space)`,
          `Customer Name: ${customerName}`,
          `Email: ${email}`,
          `Phone: ${phone}`,
          `Event Date & Time: ${eventDateTime}`,
          `Estimated Guests: ${guestCount}`,
          `Occasion: ${occasion}`,
          `Additional Requirements: ${notes || "None"}`,
        ].join("\n"),
        html: buildInquiryEmailHtml("8th Ave Private Party Inquiry", [
          ["Venue", "Times Square — 688 8th Avenue (2nd Floor Private Event Space)"],
          ["Customer Name", customerName],
          ["Email", email],
          ["Phone", phone],
          ["Event Date & Time", eventDateTime],
          ["Estimated Guests", guestCount],
          ["Occasion", occasion],
          ["Additional Requirements", notes || "None"],
        ]),
        inboxLabel: "Private Events Inbox",
      });

    const inquiry: PrivateEventInquiry = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      customerName,
      email,
      phone,
      eventDateTime,
      guestCount,
      occasion,
      notes,
      emailDispatched,
      emailStatusNote,
    };

    await savePrivateEventInquiry(inquiry);

    return NextResponse.json({
      ok: true,
      inquiryId: inquiry.id,
      emailDispatched,
      emailStatusNote,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process private party inquiry." },
      { status: 500 }
    );
  }
}
