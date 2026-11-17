import "server-only";
import { env, integrations } from "@/lib/env";
import { timeoutSignal } from "@/lib/utils";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}

/**
 * Sends a plain transactional email through Resend. Email is optional:
 * without RESEND_API_KEY and EMAIL_FROM this returns false and callers
 * tell the user the feature is not available.
 */
export async function sendEmail(input: {
  to: string;
  subject: string;
  heading: string;
  lines: string[];
  action?: { label: string; url: string };
}): Promise<boolean> {
  if (!integrations().email) return false;
  const e = env();

  const body = input.lines.map((l) => `<p style="margin:0 0 12px;color:#334155;font-size:15px;line-height:1.6">${escapeHtml(l)}</p>`).join("");
  const button = input.action
    ? `<p style="margin:20px 0"><a href="${escapeHtml(input.action.url)}" style="background:#2f63d9;color:#fff;text-decoration:none;padding:11px 18px;border-radius:10px;font-size:15px;font-weight:600;display:inline-block">${escapeHtml(input.action.label)}</a></p>`
    : "";
  const html = `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:480px;margin:0 auto;padding:28px 20px"><p style="margin:0 0 20px;font-weight:700;color:#0e1930;font-size:16px">Northstar</p><h1 style="margin:0 0 14px;color:#0e1930;font-size:20px">${escapeHtml(input.heading)}</h1>${body}${button}</div>`;
  const text = [input.heading, "", ...input.lines, input.action ? `${input.action.label}: ${input.action.url}` : ""].join("\n");

  const timeout = timeoutSignal(10_000);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${e.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: e.EMAIL_FROM, to: [input.to], subject: input.subject, html, text }),
      signal: timeout.signal,
    });
    if (!response.ok) console.error("Email provider rejected the message:", response.status);
    return response.ok;
  } catch (error) {
    console.error("Email could not be sent:", error);
    return false;
  } finally {
    timeout.clear();
  }
}
