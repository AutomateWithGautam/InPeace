import config from "@/config";

const DISCORD_INVITE_LINK = process.env.DISCORD_INVITE_LINK || "https://discord.gg/your-invite";

let sendEmailFn = null;

async function getSendEmail() {
  if (sendEmailFn) return sendEmailFn;
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY not set — emails will be skipped");
    return null;
  }
  const { sendEmail } = await import("@/libs/resend");
  sendEmailFn = sendEmail;
  return sendEmail;
}

export async function sendOnboardingEmail(to, name) {
  const send = await getSendEmail();
  if (!send) return;

  const subject = `Welcome to ${config.appName} Community!`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h1 style="color: #6C63FF;">Welcome to ${config.appName}, ${name}!</h1>

      <p>Your Community Care subscription is now active. Here's everything you need to get started:</p>

      <div style="background: #F3F0FF; border-radius: 12px; padding: 20px; margin: 20px 0;">
        <h2 style="color: #6C63FF; margin-top: 0;">Join Our Discord Community</h2>
        <p>Click the link below to join our private, moderated community:</p>
        <a href="${DISCORD_INVITE_LINK}" style="display: inline-block; background: #6C63FF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">
          Join Discord
        </a>
        <p style="font-size: 13px; color: #666; margin-top: 12px;">
          Once you join, you'll automatically be assigned the <strong>Community Member</strong> role.
        </p>
      </div>

      <div style="background: #F8F8F8; border-radius: 12px; padding: 20px; margin: 20px 0;">
        <h2 style="margin-top: 0;">Community Guidelines</h2>
        <ul style="padding-left: 20px;">
          <li>Be kind, respectful, and supportive to fellow members.</li>
          <li>Keep conversations confidential — what's shared here stays here.</li>
          <li>No diagnosing, prescribing, or giving medical advice.</li>
          <li>Use anonymous usernames if you prefer privacy.</li>
          <li>If you're in crisis, please contact emergency services immediately.</li>
        </ul>
      </div>

      <div style="background: #FFF3CD; border-radius: 12px; padding: 20px; margin: 20px 0;">
        <h2 style="margin-top: 0;">Important Disclaimer</h2>
        <p style="margin-bottom: 0;">
          ${config.appName} Community is a <strong>peer support space</strong>, not a substitute for 
          professional therapy, medical advice, or crisis intervention. If you are experiencing a 
          mental health emergency, please contact your local emergency services or a crisis helpline immediately.
        </p>
      </div>

      <div style="margin-top: 20px;">
        <h3>What You Get Access To:</h3>
        <ul style="padding-left: 20px;">
          <li>Peer support channels</li>
          <li>Topic-based mental health discussions</li>
          <li>Ability to book 1:1 sessions anytime</li>
        </ul>
      </div>

      <p style="color: #888; font-size: 13px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 15px;">
        Questions? Reach out at <a href="mailto:support@reliefy.life">support@reliefy.life</a>
      </p>
    </div>
  `;

  return send({ to, subject, html });
}

export async function sendPaymentFailureEmail(to, name) {
  const send = await getSendEmail();
  if (!send) return;

  const subject = `${config.appName} — Action Required: Payment Failed`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h1 style="color: #E53E3E;">Payment Failed</h1>

      <p>Hi ${name},</p>

      <p>
        We were unable to process your monthly subscription payment for 
        <strong>${config.appName} Community Care</strong>.
      </p>

      <div style="background: #FFF5F5; border-radius: 12px; padding: 20px; margin: 20px 0;">
        <h3 style="color: #E53E3E; margin-top: 0;">What happens now?</h3>
        <ul style="padding-left: 20px;">
          <li>Your Community access has been temporarily paused.</li>
          <li>Your Discord role will be removed until payment is resolved.</li>
          <li>Once payment succeeds, access will be restored automatically.</li>
        </ul>
      </div>

      <p>
        Please update your payment method or ensure sufficient funds are available. 
        If you believe this is an error, contact us at 
        <a href="mailto:support@reliefy.life">support@reliefy.life</a>.
      </p>

      <p style="color: #888; font-size: 13px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 15px;">
        — The ${config.appName} Team
      </p>
    </div>
  `;

  return send({ to, subject, html });
}
