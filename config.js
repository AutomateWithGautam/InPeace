import themes from "daisyui/src/theming/themes";

const config = {
  // REQUIRED
  appName: "Reliefy",
  // REQUIRED: a short description of your app for SEO tags (can be overwritten)
  appDescription:
    "Affordable online therapy, wherever you are. Private 1:1 sessions with licensed therapists on Google Meet, plus daily check-ins and a caring community.",
  // REQUIRED (no https://, not trialing slash at the end, just the naked domain)
  domainName: "reliefy.life",
  crisp: {
    // Crisp website ID. IF YOU DON'T USE CRISP: just remove this => Then add a support email in this config file (resend.supportEmail) otherwise customer support won't work.
    id: "",
    // Hide Crisp by default, except on route "/". Crisp is toggled with <ButtonSupport/>. If you want to show Crisp on every routes, just remove this below
    onlyShowOnRoutes: ["/"],
  },
  stripe: {
    // Create multiple plans in your Stripe dashboard, then add them here. You can add as many plans as you want, just make sure to add the priceId
    plans: [
      {
        // ISO 4217 — must match Stripe/Cashfree currency for this priceId
        currency: "INR",
        // Internal plan key (Cashfree charges by amount). Must be unique per plan.
        priceId: "price_community",
        name: "Community Care",
        description: "Join a supportive mental health community",
        price: 79,
        isSubscription: true,
        subscriptionInterval: "MONTH",
        features: [
          { name: "Private, moderated community (use a nickname)" },
          { name: "Topic-based support channels" },
          { name: "Daily mood check-ins on your dashboard" },
          { name: "Add a 1:1 therapist session whenever you're ready" },
        ],
      },
      {
        // REQUIRED — we use this to find the plan in the webhook (for instance if you want to update the user's credits based on the plan)
        currency: "INR",
        priceId: "price_starter",
        //  REQUIRED - Name of the plan, displayed on the pricing page
        name: "Starter Care",
        // Highlighted on the pricing page (only one plan should have isFeatured: true),
        // with this label. Keep the label true: no "most popular" until it is.
        isFeatured: true,
        featuredLabel: "Best place to start",
        // A friendly description of the plan, displayed on the pricing page. Tip: explain why this plan and not others
        description: "One full session with a therapist you choose",
        // The price you want to display, the one user will be charged on Stripe.
        price: 1200,
        // priceAnchor (a crossed-out "was" price) is shown only if set. Only use a price this
        // plan was actually sold at, or it reads as a fake discount.
        features: [
          {
            name: "1 private session (40 min) on Google Meet",
          },
          { name: "Pick a time that suits you" },
          { name: "Session summary & next steps from your therapist" },
          { name: "Daily mood check-ins on your dashboard" },
        ],
      },
      {
        currency: "INR",
        priceId: "price_advanced",
        name: "Advanced Care",
        description: "Best for regular therapy sessions and deeper support",
        price: 4000,
        isSubscription: true,
        subscriptionInterval: "MONTH",
        features: [
          {
            name: "3 private sessions/month (40 min) on Google Meet",
          },
          { name: "Same therapist every month" },
          { name: "Summary & next steps after every session" },
          { name: "Mood tracking to spot patterns between sessions" },
          { name: "Access to the private support community" },
          { name: "Cancel anytime from your dashboard" },
        ],
      },
    ],
  },
  payouts: {
    // Reliefy keeps this share of every therapy payment; the rest is owed to the therapist.
    platformFeePercent: 15,
  },
  resend: {
    // REQUIRED — Email 'From' field to be used when sending magic login links
    fromNoReply: `Reliefy <noreply@reliefy.life>`,
    // REQUIRED — Email 'From' field to be used when sending other emails, like abandoned carts, updates etc..
    fromAdmin: `admin at Reliefy <admin@reliefy.life>`,
    // Email shown to customer if need support. Leave empty if not needed => if empty, set up Crisp above, otherwise you won't be able to offer customer support."
    supportEmail: "support@reliefy.life",
  },
  colors: {
    // REQUIRED — The DaisyUI theme to use (added to the main layout.js). Leave blank for default (light & dark mode). If you any other theme than light/dark, you need to add it in config.tailwind.js in daisyui.themes.
    theme: "light",
    // REQUIRED — This color will be reflected on the whole app outside of the document (loading bar, Chrome tabs, etc..). By default it takes the primary color from your DaisyUI theme (make sure to update your the theme name after "data-theme=")
    // OR you can just do this to use a custom color: main: "#f37055". HEX only.
    main: themes["light"]["primary"],
  },
  auth: {
    loginUrl: "/signin",
    callbackUrl: "/dashboard",
  },
};

export default config;
