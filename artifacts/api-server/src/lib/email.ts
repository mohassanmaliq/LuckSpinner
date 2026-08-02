import { Resend } from "resend";

let resend: Resend | null = null;

function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  if (!resend) resend = new Resend(process.env.RESEND_API_KEY);
  return resend;
}

export async function sendWinnerEmail(opts: {
  toEmail: string;
  toName: string;
  drawTitle: string;
  prizeName: string;
  hostName: string;
}): Promise<void> {
  const client = getResend();
  if (!client) {
    // Email not configured — log and skip silently
    return;
  }

  await client.emails.send({
    from: "Draw Desk <noreply@drawdesk.app>",
    to: opts.toEmail,
    subject: `You won "${opts.prizeName}" in ${opts.drawTitle}!`,
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 560px; margin: 0 auto; background: #FAF9F6; padding: 32px; border-radius: 12px; border: 1px solid #E5E0D8;">
        <div style="text-align: center; margin-bottom: 24px;">
          <div style="font-size: 48px; margin-bottom: 8px;">🎉</div>
          <h1 style="color: #1B1F2A; font-size: 28px; margin: 0;">You won!</h1>
        </div>
        <p style="color: #1B1F2A; font-size: 16px; line-height: 1.6;">
          Hi ${opts.toName},
        </p>
        <p style="color: #1B1F2A; font-size: 16px; line-height: 1.6;">
          Congratulations! You have been selected as the winner of the draw <strong>${opts.drawTitle}</strong> hosted by <strong>${opts.hostName}</strong>.
        </p>
        <div style="background: #fff; border: 2px solid #B8923F; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
          <p style="color: #8F6E2C; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 4px 0;">Your Prize</p>
          <p style="color: #1B1F2A; font-size: 22px; font-weight: 700; margin: 0;">${opts.prizeName}</p>
        </div>
        <p style="color: #1B1F2A; font-size: 16px; line-height: 1.6;">
          The host will be in touch with you shortly to arrange delivery of your prize.
        </p>
        <p style="color: #6B6560; font-size: 13px; margin-top: 32px;">
          Draw Desk — Fair, transparent lucky draws
        </p>
      </div>
    `,
  });
}
