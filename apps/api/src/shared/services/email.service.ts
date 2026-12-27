import { apiConfig } from "../../config.js";

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Transactional email adapter powered by Resend REST API (zero SDK dependency).
 * In local dev when RESEND_API_KEY is unset, logs the message cleanly to stdout.
 * In production, missing RESEND_API_KEY throws loudly instead of masking delivery failures.
 */
export async function sendEmail(payload: EmailPayload): Promise<{ sent: boolean; provider: "resend" | "dev-console" }> {
  if (!apiConfig.resendApiKey) {
    if (apiConfig.isProduction) {
      throw new Error("RESEND_API_KEY is required to send emails in production");
    }
    console.log(
      `\n[btl-email dev-console]\nTo: ${payload.to}\nSubject: ${payload.subject}\n${payload.text}\n`
    );
    return { sent: true, provider: "dev-console" };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiConfig.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: apiConfig.emailFrom,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Resend email delivery failed (${res.status}): ${detail.slice(0, 200)}`);
  }

  return { sent: true, provider: "resend" };
}
