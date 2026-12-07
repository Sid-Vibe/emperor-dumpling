export function isSpamSubmission(body: {
  website?: string;
  _hp?: string;
  submittedAt?: number;
}): boolean {
  if ((body.website && body.website.trim()) || (body._hp && body._hp.trim())) {
    return true;
  }
  if (
    typeof body.submittedAt === "number" &&
    body.submittedAt > 0 &&
    Date.now() - body.submittedAt < 1200
  ) {
    return true;
  }
  return false;
}

export async function sendDirectEmail(params: {
  to: string[];
  replyTo?: string;
  subject: string;
  text: string;
}): Promise<{ ok: boolean; error?: string }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const recipients = Array.from(
    new Set(params.to.map((e) => e.trim()).filter((e) => e.includes("@")))
  );
  if (!resendKey || recipients.length === 0) {
    return { ok: false, error: "Resend not configured" };
  }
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
          "Emperor Dumpling <onboarding@resend.dev>",
        to: recipients,
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
        subject: params.subject,
        text: params.text,
      }),
    });
    return res.ok ? { ok: true } : { ok: false, error: `HTTP ${res.status}` };
  } catch {
    return { ok: false, error: "Network error" };
  }
}

export async function dispatchNotificationEmail(params: {
  targetEmail?: string | string[];
  replyTo?: string;
  subject: string;
  text: string;
  inboxLabel: string;
}): Promise<{ emailDispatched: boolean; emailStatusNote: string }> {
  const rawTargets = Array.isArray(params.targetEmail)
    ? params.targetEmail
    : [params.targetEmail || ""];

  const recipients = Array.from(
    new Set(
      [
        ...rawTargets.map((s) => s.trim()),
        process.env.CATERING_NOTIFICATION_EMAIL?.trim() || "",
        process.env.CATERING_NOTIFICATION_EMAIL_2?.trim() || "",
      ].filter((e) => e.includes("@"))
    )
  );

  if (!process.env.RESEND_API_KEY?.trim() || recipients.length === 0) {
    return {
      emailDispatched: false,
      emailStatusNote: `Saved in ${params.inboxLabel}. Email forwarding requires RESEND_API_KEY and recipient email(s).`,
    };
  }

  const sent = await sendDirectEmail({
    to: recipients,
    replyTo: params.replyTo,
    subject: params.subject,
    text: params.text,
  });

  if (sent.ok) {
    return {
      emailDispatched: true,
      emailStatusNote: `Saved in ${params.inboxLabel} and emailed to ${recipients.join(
        ", "
      )}.`,
    };
  }

  return {
    emailDispatched: false,
    emailStatusNote: `Saved in ${params.inboxLabel}, but email dispatch failed. Verify your Resend domain / RESEND_API_KEY.`,
  };
}
