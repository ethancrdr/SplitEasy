// Lightweight transactional email via the Resend REST API.
// No-op (logs a warning) when RESEND_API_KEY is not configured, so callers can
// always invoke it safely.

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'SplitEasy <onboarding@resend.dev>';

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({
  to,
  subject,
  html,
}: SendEmailParams): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  if (!RESEND_API_KEY) {
    console.warn('[email] RESEND_API_KEY not set — skipping email to', to);
    return { ok: false, skipped: true };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: FROM_EMAIL, to, subject, html }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error('[email] Resend error', res.status, text);
      return { ok: false, error: text };
    }
    return { ok: true };
  } catch (error) {
    console.error('[email] send failed', error);
    return { ok: false, error: String(error) };
  }
}

function layout(body: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f4f6f5;font-family:system-ui,sans-serif;padding:32px;">
    <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px;">
      ${body}
      <p style="margin-top:32px;font-size:12px;color:#9aa6a2;">SplitEasy — split shared expenses without the awkwardness.</p>
    </div>
  </body></html>`;
}

export function renderInviteEmail({
  inviterName,
  groupName,
  inviteUrl,
}: {
  inviterName?: string;
  groupName?: string;
  inviteUrl: string;
}): { subject: string; html: string } {
  const who = inviterName || 'Someone';
  const what = groupName || 'a group';
  const subject = `${who} invited you to ${what} on SplitEasy`;
  const html = layout(`
    <h1 style="font-size:20px;color:#1E2B28;margin:0 0 8px;">You're invited 🎉</h1>
    <p style="font-size:15px;color:#4B5B57;line-height:1.5;">
      ${who} invited you to join <strong>${what}</strong> on SplitEasy to split shared expenses.
    </p>
    <a href="${inviteUrl}" style="display:inline-block;margin-top:20px;background:#1FC9A0;color:#fff;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:12px;">
      Join the group
    </a>
    <p style="margin-top:16px;font-size:12px;color:#9aa6a2;">This invite link expires in 7 days.</p>
  `);
  return { subject, html };
}
