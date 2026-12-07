import config from "@/config";

// schema.org data for search engines and AI answer engines: who Reliefy is, the site,
// and the FAQ (kept in step with components/FAQ.js; plain text only).
const SITE = `https://${config.domainName}`;
const price = (name) => config.stripe.plans.find((p) => p.name === name)?.price;
export const PRICING_ANSWER = `Starter Care is ₹${price("Starter Care")} for one 40-minute session. Advanced Care is ₹${price("Advanced Care")} a month for three 40-minute sessions with the same therapist.`;

export const FAQ_TEXT = [
  [
    "What is Reliefy?",
    "Reliefy makes mental health support affordable and easy to reach, 100% online. You can talk one-to-one with a therapist and use daily tools on your dashboard (mood check-ins, guided habits and an AI wellness companion) between sessions.",
  ],
  [
    "How do therapy sessions work?",
    "Sessions are private, 40-minute video calls on Google Meet. Choose a plan and answer a short questionnaire, pick a therapist whose profile fits you, pay securely, then choose a time on your therapist's calendar. After each session your therapist shares a short summary and next steps on your dashboard.",
  ],
  [
    "How much does Reliefy cost?",
    PRICING_ANSWER,
  ],
  [
    "Can I switch therapist?",
    "Yes, and it's free. On your dashboard, choose Switch therapist and pick someone new. Sessions you've paid for but haven't used move to them, and on Advanced Care every month after that is with them too. Your notes from your previous therapist stay on your dashboard, and your new therapist doesn't see them. If you already have a session booked, cancel it first using the link in your confirmation email.",
  ],
  [
    "Can I cancel my subscription?",
    "Yes, anytime from your dashboard. Your plan stays active until the end of the period you've paid for, and you won't be charged again.",
  ],
  [
    "Is my information private?",
    "Yes. Your sessions are private between you and your therapist, and we never sell your data. Your therapist only sees your daily check-ins if you choose to share them.",
  ],
  [
    "What if I'm in crisis?",
    "Reliefy isn't an emergency service. If you're in danger or thinking about suicide, call your local emergency number right away. In India, call Tele-MANAS on 14416 (free, 24x7) or 112. Elsewhere, you can find a free helpline at findahelpline.com.",
  ],
];

export default function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE}/#organization`,
        name: config.appName,
        url: SITE,
        logo: `${SITE}/icon.png`,
        description: config.appDescription,
        email: config.resend.supportEmail,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        url: SITE,
        name: config.appName,
        inLanguage: "en-IN",
        publisher: { "@id": `${SITE}/#organization` },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ_TEXT.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      // JSON from our own config; "<" escaped so text can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
