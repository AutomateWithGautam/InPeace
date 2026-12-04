import config from "@/config";

// Server-only (never NEXT_PUBLIC_): the invite is sent only to people who paid.
const DISCORD_INVITE_LINK = process.env.DISCORD_INVITE_LINK || "";

/** Inline palette — matches site mood; safe for major email clients. */
const C = {
  pageBg: "#eef6f2",
  card: "#ffffff",
  text: "#1e2d2a",
  muted: "#5c6e6a",
  primary: "#059669",
  primaryHover: "#047857",
  accentSoft: "#ecfdf5",
  border: "#d1fae5",
  warningBg: "#fffbeb",
  warningBorder: "#fde68a",
  danger: "#b45309",
  dangerBg: "#fff7ed",
  dangerBorder: "#fed7aa",
};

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

function escapeHtml(value) {
  if (value == null) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const supportMailto = `mailto:${config.resend.supportEmail}`;
const siteUrl = `https://${config.domainName}`;

/**
 * Shared wrapper: preheader, centered card, footer.
 * @param {{ preheader: string, children: string }} opts
 */
function emailShell({ preheader, children }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<title>${config.appName}</title>
</head>
<body style="margin:0;padding:0;background-color:${C.pageBg};-webkit-font-smoothing:antialiased;">
  <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">
    ${escapeHtml(preheader)}
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${C.pageBg};">
    <tr>
      <td align="center" style="padding:32px 16px 48px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;">
          <tr>
            <td style="border-radius:20px;overflow:hidden;background-color:${C.card};box-shadow:0 4px 24px rgba(30,60,50,0.08);border:1px solid ${C.border};">
              ${children}
            </td>
          </tr>
          <tr>
            <td style="padding:24px 8px 0;text-align:center;">
              <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:13px;color:${C.muted};line-height:1.6;">
                <a href="${siteUrl}" style="color:${C.primary};text-decoration:none;font-weight:600;">${escapeHtml(config.domainName)}</a>
                <span style="color:${C.muted};"> · </span>
                <a href="${supportMailto}" style="color:${C.muted};text-decoration:underline;text-underline-offset:2px;">${escapeHtml(config.resend.supportEmail)}</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function emailHeader({ eyebrow, title }) {
  return `
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px 24px;background-color:#047857;background-image:linear-gradient(135deg,#047857 0%,#059669 45%,#0d9488 100%);">
        <p style="margin:0 0 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.85);">
          ${eyebrow}
        </p>
        <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:500;line-height:1.25;color:#ffffff;letter-spacing:-0.02em;">
          ${title}
        </h1>
      </td>
    </tr>
  </table>`;
}

function bulletRow(text, { icon = "✓", iconColor = C.primary } = {}) {
  return `
  <tr>
    <td style="padding:6px 0;vertical-align:top;width:28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:15px;color:${iconColor};">${icon}</td>
    <td style="padding:6px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:15px;line-height:1.55;color:${C.text};">${text}</td>
  </tr>`;
}

function ctaButton(href, label) {
  return `
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:8px 0 0;">
    <tr>
      <td style="border-radius:999px;background-color:${C.primary};">
        <a href="${href}" target="_blank" rel="noopener noreferrer"
          style="display:inline-block;padding:14px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;">
          ${label}
        </a>
      </td>
    </tr>
  </table>`;
}

/**
 * Magic-link sign-in email (used by NextAuth's EmailProvider).
 * Subject and preview deliberately say nothing about therapy — phones are often shared.
 * Throws if sending fails so NextAuth can show an error instead of "check your inbox".
 */
export async function sendMagicLinkEmail({ to, url, expiresInMinutes }) {
  const send = await getSendEmail();
  if (!send) throw new Error("Email sending is not configured");
  const { subject, html, text } = renderMagicLinkEmail({ url, expiresInMinutes });
  await send({ from: config.resend.fromNoReply, to, subject, html, text });
}

export function renderMagicLinkEmail({ url, expiresInMinutes }) {
  const safeUrl = escapeHtml(url);
  const expiry =
    expiresInMinutes >= 60 * 24
      ? `${Math.round(expiresInMinutes / (60 * 24))} day${expiresInMinutes >= 60 * 48 ? "s" : ""}`
      : expiresInMinutes >= 60
        ? `${Math.round(expiresInMinutes / 60)} hour${expiresInMinutes >= 120 ? "s" : ""}`
        : `${expiresInMinutes} minutes`;
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";

  const inner = `
  ${emailHeader({ eyebrow: config.appName, title: "Your sign-in link" })}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px 8px;">
        <p style="margin:0 0 20px;font-family:${font};font-size:16px;line-height:1.6;color:${C.text};">
          Tap the button below to sign in to your ${escapeHtml(config.appName)} space. No password needed.
        </p>
        ${ctaButton(safeUrl, `Sign in to ${escapeHtml(config.appName)}`)}
        <p style="margin:24px 0 0;font-family:${font};font-size:13px;line-height:1.6;color:${C.muted};">
          This link works once and expires in ${expiry}. Open it on the device where you want to be signed in.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:20px 32px 28px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${C.accentSoft};border-radius:14px;">
          <tr>
            <td style="padding:14px 16px;font-family:${font};font-size:12px;line-height:1.6;color:${C.muted};">
              Button not working? Copy this link into your browser:<br>
              <a href="${safeUrl}" style="color:${C.primary};word-break:break-all;">${safeUrl}</a>
            </td>
          </tr>
        </table>
        <p style="margin:18px 0 0;font-family:${font};font-size:12px;line-height:1.6;color:${C.muted};">
          Didn&rsquo;t ask for this? You can safely ignore this email. Nobody can sign in without this link.
        </p>
      </td>
    </tr>
  </table>`;

  return {
    subject: `Your ${config.appName} sign-in link`,
    html: emailShell({ preheader: `Your sign-in link. It expires in ${expiry}.`, children: inner }),
    text: `Sign in to ${config.appName}\n\nOpen this link to sign in (works once, expires in ${expiry}):\n${url}\n\nDidn't ask for this? You can ignore this email.\n\n${config.domainName}`,
  };
}

/** Password reset link for a therapist account. Expires in 1 hour. */
export async function sendTherapistPasswordResetEmail(to, firstName, url) {
  const send = await getSendEmail();
  if (!send) throw new Error("Email sending is not configured");
  const safeUrl = escapeHtml(url);
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
  const inner = `
  ${emailHeader({ eyebrow: config.appName, title: "Reset your password" })}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px 8px;">
        <p style="margin:0 0 20px;font-family:${font};font-size:16px;line-height:1.6;color:${C.text};">
          Hi ${escapeHtml(firstName || "there")}, tap the button below to choose a new password for your therapist account.
        </p>
        ${ctaButton(safeUrl, "Choose a new password")}
        <p style="margin:24px 0 0;font-family:${font};font-size:13px;line-height:1.6;color:${C.muted};">
          This link works once and expires in 1 hour.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:20px 32px 28px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${C.accentSoft};border-radius:14px;">
          <tr>
            <td style="padding:14px 16px;font-family:${font};font-size:12px;line-height:1.6;color:${C.muted};">
              Button not working? Copy this link into your browser:<br>
              <a href="${safeUrl}" style="color:${C.primary};word-break:break-all;">${safeUrl}</a>
            </td>
          </tr>
        </table>
        <p style="margin:18px 0 0;font-family:${font};font-size:12px;line-height:1.6;color:${C.muted};">
          Didn&rsquo;t ask for this? You can ignore this email. Your password won&rsquo;t change.
        </p>
      </td>
    </tr>
  </table>`;
  await send({
    from: config.resend.fromNoReply,
    to,
    subject: `Reset your ${config.appName} password`,
    html: emailShell({ preheader: "Choose a new password. The link expires in 1 hour.", children: inner }),
    text: `Hi ${firstName || "there"},\n\nChoose a new password for your ${config.appName} therapist account (link works once, expires in 1 hour):\n${url}\n\nDidn't ask for this? You can ignore this email.`,
  });
}

/** Tells the therapist a member has paid and may book through their calendar. */
export async function sendTherapistNewBookingEmail(to, firstName, planName) {
  const send = await getSendEmail();
  if (!send) return;
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
  const inner = `
  ${emailHeader({ eyebrow: "New member", title: `You have a new ${escapeHtml(planName)} member` })}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px;font-family:${font};font-size:15px;line-height:1.65;color:${C.text};">
        <p style="margin:0 0 16px;">Hi ${escapeHtml(firstName || "there")}, a member has paid for <strong>${escapeHtml(planName)}</strong> with you. They'll pick a time on your calendar, and the session invite will arrive from your scheduling tool.</p>
        <p style="margin:0 0 20px;">After each session, add a short summary and next steps in your dashboard. Your member sees them in their space.</p>
        ${ctaButton(`${siteUrl}/therapist-dashboard`, "Open your dashboard")}
      </td>
    </tr>
  </table>`;
  await send({
    to,
    subject: `${config.appName}: new ${planName} member`,
    html: emailShell({ preheader: `A new member booked ${planName} with you.`, children: inner }),
    text: `Hi ${firstName || "there"},\n\nA member has paid for ${planName} with you. They'll pick a time on your calendar.\nAfter each session, add notes in your dashboard: ${siteUrl}/therapist-dashboard`,
  });
}

export async function sendOnboardingEmail(to, name) {
  const send = await getSendEmail();
  if (!send) return;

  const safeName = escapeHtml(name);
  const subject = `Welcome to ${config.appName} — you’re in`;

  const inner = `
  ${emailHeader({
    eyebrow: config.appName,
    title: `Welcome, ${safeName}`,
  })}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:16px;line-height:1.65;color:${C.text};">
        Your <strong style="color:${C.text};">Community Care</strong> membership is active. Here’s a calm path into the space we’ve built for you.
      </td>
    </tr>
    <tr>
      <td style="padding:20px 32px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${C.accentSoft};border-radius:16px;border:1px solid ${C.border};">
          <tr>
            <td style="padding:22px 24px;">
              <p style="margin:0 0 6px;font-family:Georgia,serif;font-size:18px;font-weight:600;color:${C.primary};">Step inside the community</p>
              <p style="margin:0 0 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;line-height:1.55;color:${C.muted};">
                Private, moderated Discord — introduce yourself when you’re ready.
              </p>
              ${DISCORD_INVITE_LINK ? ctaButton(DISCORD_INVITE_LINK, "Join Discord") : ctaButton(`${siteUrl}/signin?callbackUrl=/dashboard`, "Open your dashboard")}
              <p style="margin:16px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;line-height:1.5;color:${C.muted};">
                You can always find the community link on your dashboard.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 20px;">
        <p style="margin:0 0 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${C.muted};">What you unlock</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
          ${bulletRow("Peer support channels — share and listen on your terms")}
          ${bulletRow("Topic-based conversations around mental health &amp; growth")}
          ${bulletRow("Book 1:1 sessions with therapists when you need deeper support")}
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 20px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8faf9;border-radius:14px;border:1px solid #e7ece9;">
          <tr>
            <td style="padding:20px 22px;">
              <p style="margin:0 0 10px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;font-weight:600;color:${C.text};">Community guidelines</p>
              <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;line-height:1.65;color:${C.muted};">
                Be kind and respectful · Keep what’s shared here confidential · No medical advice or diagnosis · Anonymous names welcome ·
                <strong style="color:${C.text};">In crisis, use emergency services or a crisis line</strong> — not this community.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 28px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${C.warningBg};border-radius:14px;border:1px solid ${C.warningBorder};">
          <tr>
            <td style="padding:18px 20px;">
              <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;line-height:1.65;color:${C.text};">
                <strong>Important:</strong> ${escapeHtml(config.appName)} is a <strong>peer support</strong> space, not therapy, medical care, or crisis support. For emergencies, contact local emergency services or a helpline immediately.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>`;

  const html = emailShell({
    preheader: `You're in — join Discord and explore ${config.appName} Community Care.`,
    children: inner,
  });

  return send({ to, subject, html });
}

export async function sendPaymentConfirmationEmail(to, name, planName, amount, therapistName) {
  const send = await getSendEmail();
  if (!send) return;

  const safeName = escapeHtml(name);
  const safePlan = escapeHtml(planName);
  const safeTherapist = escapeHtml(therapistName);
  const subject = `${config.appName} — Payment confirmed`;

  const inner = `
  ${emailHeader({
    eyebrow: "Payment confirmed",
    title: `Thank you, ${safeName}`,
  })}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:16px;line-height:1.65;color:${C.text};">
        Your <strong style="color:${C.text};">${safePlan}</strong> plan is now active.${safeTherapist ? ` You've been matched with <strong>${safeTherapist}</strong>.` : ""}
      </td>
    </tr>
    <tr>
      <td style="padding:16px 32px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${C.accentSoft};border-radius:16px;border:1px solid ${C.border};">
          <tr>
            <td style="padding:22px 24px;">
              <p style="margin:0 0 6px;font-family:Georgia,serif;font-size:18px;font-weight:600;color:${C.primary};">Your booking details</p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                ${bulletRow(`Plan: <strong>${safePlan}</strong>`)}
                ${amount ? bulletRow(`Amount: <strong>₹${amount}</strong>`) : ""}
                ${safeTherapist ? bulletRow(`Therapist: <strong>${safeTherapist}</strong>`) : ""}
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 20px;">
        <p style="margin:0 0 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;line-height:1.55;color:${C.muted};">
          Your next step: book your session using the link below.
        </p>
        ${ctaButton(`${siteUrl}/signin?callbackUrl=/dashboard`, "Book your session")}
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 28px;">
        <p style="margin:0;font-family:Georgia,serif;font-size:14px;font-style:italic;color:${C.muted};line-height:1.5;">
          — The ${escapeHtml(config.appName)} team
        </p>
      </td>
    </tr>
  </table>`;

  const html = emailShell({
    preheader: `Payment confirmed for ${safePlan}. Book your therapy session now.`,
    children: inner,
  });

  return send({ to, subject, html });
}

export async function sendWelcomeEmail(to, name, planName, therapistName, bookingLink) {
  const send = await getSendEmail();
  if (!send) return;

  const safeName = escapeHtml(name);
  const safePlan = escapeHtml(planName);
  const safeTherapist = escapeHtml(therapistName);
  const subject = `Welcome to ${config.appName} — your ${safePlan} plan is active`;

  const inner = `
  ${emailHeader({
    eyebrow: config.appName,
    title: `Welcome, ${safeName}`,
  })}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:16px;line-height:1.65;color:${C.text};">
        Your <strong style="color:${C.text};">${safePlan}</strong> plan is active.${safeTherapist ? ` Your therapist is <strong>${safeTherapist}</strong>.` : ""}
      </td>
    </tr>
    <tr>
      <td style="padding:20px 32px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${C.accentSoft};border-radius:16px;border:1px solid ${C.border};">
          <tr>
            <td style="padding:22px 24px;">
              <p style="margin:0 0 6px;font-family:Georgia,serif;font-size:18px;font-weight:600;color:${C.primary};">Book your first session</p>
              <p style="margin:0 0 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;line-height:1.55;color:${C.muted};">
                Choose a time that works best for you. You have 3 sessions available this month.
              </p>
              ${ctaButton(bookingLink || `${siteUrl}/signin?callbackUrl=/dashboard`, "Book a session")}
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 20px;">
        <p style="margin:0 0 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${C.muted};">What's included</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
          ${bulletRow("3 private sessions per month on Google Meet")}
          ${bulletRow("Summary and next steps after every session")}
          ${bulletRow("Mood tracking on your dashboard")}
          ${bulletRow("Access to the private support community")}
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 28px;">
        <p style="margin:0;font-family:Georgia,serif;font-size:14px;font-style:italic;color:${C.muted};line-height:1.5;">
          — The ${escapeHtml(config.appName)} team
        </p>
      </td>
    </tr>
  </table>`;

  const html = emailShell({
    preheader: `Welcome to ${config.appName} ${safePlan}. Book your first session now.`,
    children: inner,
  });

  return send({ to, subject, html });
}

export async function sendSessionBookedEmail(to, name, therapistName, sessionDate) {
  const send = await getSendEmail();
  if (!send) return;

  const safeName = escapeHtml(name);
  const safeTherapist = escapeHtml(therapistName);
  const safeDate = escapeHtml(sessionDate || "scheduled");
  const subject = `${config.appName} — Your session is confirmed`;

  const inner = `
  ${emailHeader({
    eyebrow: "Session confirmed",
    title: `You're all set, ${safeName}`,
  })}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:16px;line-height:1.65;color:${C.text};">
        Your session with <strong style="color:${C.text};">${safeTherapist}</strong> is confirmed${safeDate !== "scheduled" ? ` for <strong>${safeDate}</strong>` : ""}.
      </td>
    </tr>
    <tr>
      <td style="padding:16px 32px 20px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${C.accentSoft};border-radius:16px;border:1px solid ${C.border};">
          <tr>
            <td style="padding:22px 24px;">
              <p style="margin:0 0 14px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;font-weight:600;color:${C.text};">Before your session</p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                ${bulletRow("Find a quiet, private space")}
                ${bulletRow("Test your audio and video")}
                ${bulletRow("Have water nearby and get comfortable")}
                ${bulletRow("Jot down anything you'd like to discuss")}
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 28px;">
        <p style="margin:0;font-family:Georgia,serif;font-size:14px;font-style:italic;color:${C.muted};line-height:1.5;">
          We're rooting for you. — The ${escapeHtml(config.appName)} team
        </p>
      </td>
    </tr>
  </table>`;

  const html = emailShell({
    preheader: `Your therapy session with ${safeTherapist} is confirmed.`,
    children: inner,
  });

  return send({ to, subject, html });
}

export async function sendPostSessionEmail(to, name, sessionsLeft, rebookLink) {
  const send = await getSendEmail();
  if (!send) return;

  const safeName = escapeHtml(name);
  const subject = `${config.appName} — How was your session?`;

  const inner = `
  ${emailHeader({
    eyebrow: "Session complete",
    title: `Well done, ${safeName}`,
  })}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:16px;line-height:1.65;color:${C.text};">
        Great job showing up for yourself. Every session is a step forward.
      </td>
    </tr>
    <tr>
      <td style="padding:16px 32px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${C.accentSoft};border-radius:16px;border:1px solid ${C.border};">
          <tr>
            <td style="padding:22px 24px;">
              <p style="margin:0 0 6px;font-family:Georgia,serif;font-size:18px;font-weight:600;color:${C.primary};">Sessions remaining</p>
              <p style="margin:0 0 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:24px;font-weight:700;color:${C.text};">
                ${sessionsLeft != null ? sessionsLeft : "—"} session${sessionsLeft !== 1 ? "s" : ""} left
              </p>
              ${sessionsLeft > 0 ? ctaButton(rebookLink || `${siteUrl}/signin?callbackUrl=/dashboard`, "Book next session") : ctaButton(`${siteUrl}/signin?callbackUrl=/dashboard`, "See your notes")}
              <p style="margin:16px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;line-height:1.5;color:${C.muted};">
                Your therapist&rsquo;s summary and next steps are waiting in your ${escapeHtml(config.appName)} space.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 28px;">
        <p style="margin:0;font-family:Georgia,serif;font-size:14px;font-style:italic;color:${C.muted};line-height:1.5;">
          Take care. — The ${escapeHtml(config.appName)} team
        </p>
      </td>
    </tr>
  </table>`;

  const html = emailShell({
    preheader: `Your session is complete. You have ${sessionsLeft} session${sessionsLeft !== 1 ? "s" : ""} remaining.`,
    children: inner,
  });

  return send({ to, subject, html });
}

export async function sendPlanEndEmail(to, name, planName) {
  const send = await getSendEmail();
  if (!send) return;

  const safeName = escapeHtml(name);
  const safePlan = escapeHtml(planName);
  const subject = `${config.appName} — All sessions used`;

  const inner = `
  ${emailHeader({
    eyebrow: "Plan update",
    title: `${safeName}, you've completed all your sessions`,
  })}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:16px;line-height:1.65;color:${C.text};">
        You've used all sessions in your <strong>${safePlan}</strong> plan. We hope it's been a meaningful experience.
      </td>
    </tr>
    <tr>
      <td style="padding:16px 32px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${C.accentSoft};border-radius:16px;border:1px solid ${C.border};">
          <tr>
            <td style="padding:22px 24px;">
              <p style="margin:0 0 6px;font-family:Georgia,serif;font-size:18px;font-weight:600;color:${C.primary};">Continue your journey</p>
              <p style="margin:0 0 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;line-height:1.55;color:${C.muted};">
                Renew your plan or explore other options to keep growing.
              </p>
              ${ctaButton(`${siteUrl}/#pricing`, "View plans")}
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 28px;">
        <p style="margin:0;font-family:Georgia,serif;font-size:14px;font-style:italic;color:${C.muted};line-height:1.5;">
          We're always here if you need us. — The ${escapeHtml(config.appName)} team
        </p>
      </td>
    </tr>
  </table>`;

  const html = emailShell({
    preheader: `All sessions complete. Renew your ${safePlan} plan to continue.`,
    children: inner,
  });

  return send({ to, subject, html });
}

export async function sendRenewalEmail(to, name, planName, amount) {
  const send = await getSendEmail();
  if (!send) return;

  const safeName = escapeHtml(name);
  const safePlan = escapeHtml(planName);
  const subject = `${config.appName} — Your plan has been renewed`;

  const inner = `
  ${emailHeader({
    eyebrow: "Renewal confirmed",
    title: `Welcome back, ${safeName}`,
  })}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:16px;line-height:1.65;color:${C.text};">
        Your <strong style="color:${C.text};">${safePlan}</strong> plan has been renewed${amount ? ` — <strong>₹${escapeHtml(String(amount))}</strong> has been charged` : ""}.
        Your sessions have been refreshed.
      </td>
    </tr>
    <tr>
      <td style="padding:16px 32px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${C.accentSoft};border-radius:16px;border:1px solid ${C.border};">
          <tr>
            <td style="padding:22px 24px;">
              <p style="margin:0 0 6px;font-family:Georgia,serif;font-size:18px;font-weight:600;color:${C.primary};">Your new month</p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                ${bulletRow("3 fresh sessions available to book")}
                ${bulletRow("Your session notes stay on your dashboard")}
                ${bulletRow("Continued community access")}
              </table>
              <div style="margin-top:16px;">
                ${ctaButton(`${siteUrl}/signin?callbackUrl=/dashboard`, "Book a session")}
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 28px;">
        <p style="margin:0;font-family:Georgia,serif;font-size:14px;font-style:italic;color:${C.muted};line-height:1.5;">
          — The ${escapeHtml(config.appName)} team
        </p>
      </td>
    </tr>
  </table>`;

  const html = emailShell({
    preheader: `Your ${safePlan} plan has been renewed. 3 new sessions are available.`,
    children: inner,
  });

  return send({ to, subject, html });
}

export async function sendPaymentFailureEmail(to, name) {
  const send = await getSendEmail();
  if (!send) return;

  const safeName = escapeHtml(name);
  const subject = `${config.appName} — let’s fix your payment`;

  const inner = `
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px 20px;background-color:${C.dangerBg};border-bottom:1px solid ${C.dangerBorder};">
        <p style="margin:0 0 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${C.danger};">
          Billing
        </p>
        <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:500;line-height:1.3;color:${C.text};letter-spacing:-0.02em;">
          Hi ${safeName}, we couldn’t renew your subscription
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 32px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:16px;line-height:1.65;color:${C.text};">
        Your latest payment for <strong>${escapeHtml(config.appName)} Community Care</strong> didn’t go through. It happens — cards expire, limits shift — and we’d love to keep you with the community.
      </td>
    </tr>
    <tr>
      <td style="padding:16px 32px 24px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fffdfb;border-radius:16px;border:1px solid ${C.dangerBorder};">
          <tr>
            <td style="padding:22px 24px;">
              <p style="margin:0 0 14px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;font-weight:600;color:${C.text};">What this means</p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                ${bulletRow("Community access is paused until payment succeeds", { icon: "•", iconColor: C.danger })}
                ${bulletRow("Community and session access pause until the payment goes through", { icon: "•", iconColor: C.danger })}
                ${bulletRow("If you already updated your card, we’ll retry — no extra step needed", { icon: "•", iconColor: C.danger })}
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:15px;line-height:1.65;color:${C.text};">
        Update your payment method or check your bank limit, then reply or write to
        <a href="${supportMailto}" style="color:${C.primary};font-weight:600;text-decoration:none;">${escapeHtml(config.resend.supportEmail)}</a>
        if something looks wrong. We’re here to help.
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 32px;">
        <p style="margin:0;font-family:Georgia,serif;font-size:14px;font-style:italic;color:${C.muted};line-height:1.5;">
          — The ${escapeHtml(config.appName)} team
        </p>
      </td>
    </tr>
  </table>`;

  const html = emailShell({
    preheader: `Action needed: update payment to restore ${config.appName} Community access.`,
    children: inner,
  });

  return send({ to, subject, html });
}

export async function sendTherapistReviewEmail(to, firstName, { approved, note, revoked = false }) {
  const send = await getSendEmail();
  if (!send) return;
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
  const dashboard = `${siteUrl}/therapist-signin`;
  const title = approved ? "Your profile is approved" : revoked ? "Your profile is paused" : "Your profile needs a change";
  const body = approved
    ? `<p style="margin:0 0 16px;">Hi ${escapeHtml(firstName || "there")}, we've verified your credentials and your profile is now live. Members can find and book you.</p>
       <p style="margin:0 0 20px;">Before your first booking, make sure your Calendly link (set to Google Meet) is added in your dashboard.</p>`
    : `<p style="margin:0 0 16px;">Hi ${escapeHtml(firstName || "there")}, ${
        revoked
          ? "we've paused your profile, so members can't book you for now. Here's why:"
          : "we couldn't verify your profile yet. Here's what we need:"
      }</p>
       <p style="margin:0 0 20px;padding:14px 16px;border-radius:12px;background:#f6f9f7;">${escapeHtml(note || "")}</p>
       <p style="margin:0 0 20px;">Update your details in your dashboard and we'll review it again.</p>`;
  const inner = `
  ${emailHeader({ eyebrow: "Profile review", title })}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px;font-family:${font};font-size:15px;line-height:1.65;color:${C.text};">
        ${body}
        ${ctaButton(dashboard, "Open your dashboard")}
      </td>
    </tr>
  </table>`;
  await send({
    to,
    subject: `${config.appName}: ${title.toLowerCase()}`,
    html: emailShell({ preheader: title, children: inner }),
    text: approved
      ? `Hi ${firstName || "there"},\n\nYour Reliefy profile is approved and live. Add your Calendly link in your dashboard: ${dashboard}`
      : `Hi ${firstName || "there"},\n\nWe couldn't verify your profile yet:\n\n${note || ""}\n\nUpdate your details here: ${dashboard}`,
  });
}

/**
 * Sent whenever a therapist's payout details are saved, so a takeover of their account
 * can't quietly redirect their earnings. Shows the new destination masked.
 */
export async function sendPayoutDetailsChangedEmail(to, firstName, destination) {
  const send = await getSendEmail();
  if (!send) return;
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
  const inner = `
  ${emailHeader({ eyebrow: "Account security", title: "Your payout details were updated" })}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px;font-family:${font};font-size:15px;line-height:1.65;color:${C.text};">
        <p style="margin:0 0 16px;">Hi ${escapeHtml(firstName || "there")}, the account your ${escapeHtml(config.appName)} earnings are paid to was just changed to:</p>
        <p style="margin:0 0 20px;padding:14px 16px;border-radius:12px;background:#f6f9f7;font-weight:600;">${escapeHtml(destination)}</p>
        <p style="margin:0 0 20px;">If you made this change, there's nothing to do. If you didn't, reset your password now and reply to this email so we can hold your payouts.</p>
        ${ctaButton(`${siteUrl}/therapist-dashboard`, "Open your dashboard")}
      </td>
    </tr>
  </table>`;
  await send({
    to,
    subject: `${config.appName}: your payout details were updated`,
    html: emailShell({ preheader: "The account your earnings are paid to was changed.", children: inner }),
    text: `Hi ${firstName || "there"},\n\nThe account your ${config.appName} earnings are paid to was changed to: ${destination}\n\nIf this wasn't you, reset your password and reply to this email so we can hold your payouts.`,
  });
}

/** A member booked their therapist's calendar directly with no paid session left on their plan. */
export async function sendUncoveredSessionEmail(to, name, startTime) {
  const send = await getSendEmail();
  if (!send) return;
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
  const when = startTime
    ? new Date(startTime).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) + " IST"
    : "";
  const inner = `
  ${emailHeader({ eyebrow: "Your session", title: "This session isn't covered by your plan" })}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td style="padding:28px 32px;font-family:${font};font-size:15px;line-height:1.65;color:${C.text};">
        <p style="margin:0 0 16px;">Hi ${escapeHtml(name || "there")}, you booked a session${when ? ` for <strong>${escapeHtml(when)}</strong>` : ""}, but your plan has no paid sessions left.</p>
        <p style="margin:0 0 20px;">To keep it, add a session from your dashboard before it starts. If you don't need it, please cancel it using the link in your calendar invite so your therapist can offer the time to someone else.</p>
        ${ctaButton(`${siteUrl}/dashboard`, "Open your dashboard")}
      </td>
    </tr>
  </table>`;
  await send({
    to,
    subject: `${config.appName}: your session isn't covered by your plan`,
    html: emailShell({ preheader: "Add a session to keep it, or cancel it.", children: inner }),
    text: `Hi ${name || "there"},\n\nYou booked a session${when ? ` for ${when}` : ""}, but your plan has no paid sessions left. Add a session from your dashboard to keep it, or cancel it with the link in your calendar invite.\n\n${siteUrl}/dashboard`,
  });
}
