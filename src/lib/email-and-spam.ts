export function isSpamSubmission(body: {
  website?: string;
  _hp?: string;
  submittedAt?: number;
}): boolean {
  if ((body.website && body.website.trim()) || (body._hp && body._hp.trim())) {
    return true;
  }
  // Reject instant automated submissions (< 1.2s from form mount) when timestamp provided
  if (
    typeof body.submittedAt === "number" &&
    body.submittedAt > 0 &&
    Date.now() - body.submittedAt < 1200
  ) {
    return true;
  }
  return false;
}

export async function dispatchNotificationEmail(params: {
  targetEmail?: string;
  replyTo: string;
  subject: string;
  text: string;
  inboxLabel: string;
}): Promise<{ emailDispatched: boolean; emailStatusNote: string }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const recipient =
    params.targetEmail?.trim() ||
    process.env.CATERING_NOTIFICATION_EMAIL?.trim();

  if (!resendKey || !recipient) {
    return {
      emailDispatched: false,
      emailStatusNote: `Saved in ${params.inboxLabel}. Email forwarding is not active until RESEND_API_KEY and CATERING_NOTIFICATION_EMAIL are configured.`,
    };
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
        to: [recipient],
        reply_to: params.replyTo,
        subject: params.subject,
        text: params.text,
      }),
    });

    if (res.ok) {
      return {
        emailDispatched: true,
        emailStatusNote: `Saved in ${params.inboxLabel} and emailed to ${recipient}.`,
      };
    }

    return {
      emailDispatched: false,
      emailStatusNote: `Saved in ${params.inboxLabel}, but email dispatch failed. Check RESEND_API_KEY / sender domain.`,
    };
  } catch {
    return {
      emailDispatched: false,
      emailStatusNote: `Saved in ${params.inboxLabel}, but email dispatch encountered a network error.`,
    };
  }
}
