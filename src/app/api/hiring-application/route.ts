import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import {
  getPublishedContent,
  listHiringApplications,
  saveHiringApplication,
  saveResumeFile,
} from "@/lib/cms-store";
import {
  dispatchNotificationEmail,
  isSpamSubmission,
} from "@/lib/email-and-spam";
import type { HiringApplication } from "@/lib/types";

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const applications = await listHiringApplications();
  return NextResponse.json({ applications });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const website = String(formData.get("website") || "");
    const submittedAtRaw = Number(formData.get("submittedAt") || 0);

    if (isSpamSubmission({ website, submittedAt: submittedAtRaw })) {
      return NextResponse.json({
        ok: true,
        emailDispatched: false,
        emailStatusNote: "Received.",
      });
    }

    const fullName = String(formData.get("fullName") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const position = String(formData.get("position") || "").trim();
    const preferredLocationSlug = String(
      formData.get("preferredLocationSlug") || ""
    ).trim();
    const availability = String(formData.get("availability") || "").trim();
    const experience = String(formData.get("experience") || "").trim();
    const resumeEntry = formData.get("resume");

    if (!fullName || !phone || !email || !position || !availability) {
      return NextResponse.json(
        {
          error:
            "Please complete your full name, phone number, email, position, and availability.",
        },
        { status: 400 }
      );
    }

    let resumeFilename: string | undefined;
    let resumeUrl: string | undefined;
    if (resumeEntry instanceof File && resumeEntry.size > 0) {
      if (resumeEntry.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Resume file must be 5 MB or smaller." },
          { status: 400 }
        );
      }
      const buffer = Buffer.from(await resumeEntry.arrayBuffer());
      const saved = await saveResumeFile(resumeEntry.name, buffer);
      resumeFilename = saved.filename;
      resumeUrl = saved.url;
    }

    const content = await getPublishedContent();
    const location = content.locations.find(
      (l) => l.slug === preferredLocationSlug
    );
    const preferredLocationName = location
      ? `${location.name} (${location.address})`
      : "Any Manhattan Location";

    const { emailDispatched, emailStatusNote } =
      await dispatchNotificationEmail({
        targetEmail: location?.email || content.settings.generalEmail,
        replyTo: email,
        subject: `New Job Application: ${fullName} — ${position} (${preferredLocationName})`,
        text: [
          `Applicant Name: ${fullName}`,
          `Phone: ${phone}`,
          `Email: ${email}`,
          `Position Applied For: ${position}`,
          `Preferred Location: ${preferredLocationName}`,
          `Availability: ${availability}`,
          `Previous Experience: ${experience || "Not specified"}`,
          `Resume Attached in Staff Portal: ${resumeFilename || "None"}`,
        ].join("\n"),
        inboxLabel: "Hiring Applications",
      });

    const application: HiringApplication = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      fullName,
      phone,
      email,
      position,
      preferredLocationSlug: location?.slug || "any",
      preferredLocationName,
      availability,
      experience,
      ...(resumeFilename ? { resumeFilename, resumeUrl } : {}),
      emailDispatched,
      emailStatusNote,
    };

    await saveHiringApplication(application);

    return NextResponse.json({
      ok: true,
      applicationId: application.id,
      emailDispatched,
      emailStatusNote,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to submit job application." },
      { status: 500 }
    );
  }
}
