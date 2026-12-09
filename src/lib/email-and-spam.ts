export const DEFAULT_INQUIRY_RECIPIENTS = [
  "fredc280@gmail.com",
  "diwash.karki017@gmail.com",
];

export function clampText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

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

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Formats an inquiry notification into a clean, mobile-friendly HTML table.
 */
export function buildInquiryEmailHtml(
  title: string,
  rows: Array<[string, string]>
): string {
  const tableRows = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #EFE8DC;font-weight:600;color:#44403C;width:180px;vertical-align:top;">${escapeHtml(
            label
          )}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #EFE8DC;color:#1C1917;white-space:pre-line;">${escapeHtml(
            value || "N/A"
          )}</td>
        </tr>`
    )
    .join("");

  return `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:620px;margin:0 auto;border:1px solid #D8CFC0;background:#FFFFFF;border-radius:8px;overflow:hidden;">
      <div style="background:#8B1E1E;color:#FFFFFF;padding:18px 22px;">
        <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#F5E6C8;">Emperor Dumpling</p>
        <h2 style="margin:6px 0 0;font-size:20px;font-weight:600;">${escapeHtml(
          title
        )}</h2>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5;">
        ${tableRows}
      </table>
      <div style="background:#FAF7F2;padding:12px 22px;font-size:12px;color:#57534E;">
        Saved permanently in your Emperor Dumpling Admin Inbox. Reply directly to this email to respond to the customer.
      </div>
    </div>
  `.trim();
}

export async function sendDirectEmail(params: {
  to: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html?: string;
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
        ...(params.html ? { html: params.html } : {}),
      }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("[Email] Resend failed:", res.status, detail);
      return { ok: false, error: `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Network error" };
  }
}

export async function dispatchNotificationEmail(params: {
  targetEmail?: string | string[];
  replyTo?: string;
  subject: string;
  text: string;
  html?: string;
  inboxLabel: string;
}): Promise<{ emailDispatched: boolean; emailStatusNote: string }> {
  const rawTargets = Array.isArray(params.targetEmail)
    ? params.targetEmail
    : [params.targetEmail || ""];

  const recipients = Array.from(
    new Set(
      [
        ...rawTargets.map((s) => s.trim()),
        ...DEFAULT_INQUIRY_RECIPIENTS,
        process.env.CATERING_NOTIFICATION_EMAIL?.trim() || "",
        process.env.CATERING_NOTIFICATION_EMAIL_2?.trim() || "",
      ].filter((e) => e.includes("@"))
    )
  );

  if (!process.env.RESEND_API_KEY?.trim() || recipients.length === 0) {
    return {
      emailDispatched: false,
      emailStatusNote: `Saved in ${params.inboxLabel}. Email to ${recipients.join(
        ", "
      )} requires RESEND_API_KEY in Vercel.`,
    };
  }

  const sent = await sendDirectEmail({
    to: recipients,
    replyTo: params.replyTo,
    subject: params.subject,
    text: params.text,
    html: params.html,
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
