import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import {
  getPublishedContent,
  listCateringInquiries,
  saveCateringInquiry,
} from "@/lib/cms-store";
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
      preferredLocationSlug?: string;
      notes?: string;
    };

    const customerName = (body.customerName || "").trim();
    const email = (body.email || "").trim();
    const phone = (body.phone || "").trim();
    const eventDateTime = (body.eventDateTime || "").trim();
    const guestCount = (body.guestCount || "").trim();
    const preferredLocationSlug = (body.preferredLocationSlug || "").trim();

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

    let emailDispatched = false;
    let emailStatusNote =
      "Saved in Admin Catering Inbox. Email forwarding is not active until RESEND_API_KEY and CATERING_NOTIFICATION_EMAIL are configured.";

    const resendKey = process.env.RESEND_API_KEY?.trim();
    const targetEmail =
      location?.email?.trim() ||
      process.env.CATERING_NOTIFICATION_EMAIL?.trim();

    if (resendKey && targetEmail) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from:
              process.env.RESEND_FROM_EMAIL ||
              "Emperor Dumpling Catering <onboarding@resend.dev>",
            to: [targetEmail],
            reply_to: email,
            subject: `New Catering Inquiry: ${customerName} (${guestCount} guests) — ${preferredLocationName}`,
            text: [
              `Customer Name: ${customerName}`,
              `Company: ${body.companyName?.trim() || "N/A"}`,
              `Email: ${email}`,
              `Phone: ${phone}`,
              `Event Date & Time: ${eventDateTime}`,
              `Estimated Guests: ${guestCount}`,
              `Preferred Location: ${preferredLocationName}`,
              `Additional Requirements: ${body.notes?.trim() || "None"}`,
            ].join("\n"),
          }),
        });
        if (res.ok) {
          emailDispatched = true;
          emailStatusNote = `Saved in Admin Inbox and emailed to ${targetEmail}.`;
        } else {
          emailStatusNote =
            "Saved in Admin Inbox, but email dispatch failed. Check RESEND_API_KEY / sender domain.";
        }
      } catch {
        emailStatusNote =
          "Saved in Admin Inbox, but email dispatch encountered a network error.";
      }
    }

    const inquiry: CateringInquiry = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      customerName,
      companyName: (body.companyName || "").trim(),
      email,
      phone,
      eventDateTime,
      guestCount,
      preferredLocationSlug: location?.slug || "any",
      preferredLocationName,
      notes: (body.notes || "").trim(),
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
