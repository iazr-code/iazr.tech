/**
 * Transactional email through the Resend API (no SDK). Throws when Resend
 * does not accept the message. A bounded timeout keeps forms responsive if
 * Resend is down.
 */
export async function sendEmail({
  from,
  to,
  replyTo,
  subject,
  text,
}: {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
}): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    },
    signal: AbortSignal.timeout(8_000),
    body: JSON.stringify({ from, to: [to], ...(replyTo ? { reply_to: replyTo } : {}), subject, text }),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}`);
}

/** Default sender: Resend only delivers it to the account's own address. */
export const DEFAULT_FROM = "IA-ZR <onboarding@resend.dev>";
