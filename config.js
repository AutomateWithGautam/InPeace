import themes from "daisyui/src/theming/themes";

const config = {
  // REQUIRED
  appName: "Reliefy",
  // REQUIRED: a short description of your app for SEO tags (can be overwritten)
  appDescription:
    "Reliefy makes mental health support accessible and affordable. Connect with professional therapists and coaches — 100% online.",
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
        priceId:
          process.env.NODE_ENV === "development"
            ? "price_community_dev"
            : "price_community_prod",
        name: "Community Care",
        description: "Join a supportive mental health community",
        price: 100,
        isSubscription: true,
        subscriptionInterval: "MONTH",
        features: [
          { name: "Private, anonymous, moderated community" },
          { name: "Topic-based support channels" },
          { name: "Book 1:1 sessions anytime" },
        ],
      },
      {
        // REQUIRED — we use this to find the plan in the webhook (for instance if you want to update the user's credits based on the plan)
        priceId:
          process.env.NODE_ENV === "development"
            ? "price_1Niyy5AxyNprDp7iZIqEyD2h"
            : "price_456",
        //  REQUIRED - Name of the plan, displayed on the pricing page
        name: "Starter Care",
        // A friendly description of the plan, displayed on the pricing page. Tip: explain why this plan and not others
        description: "Perfect for quick talks with a therapist",
        // The price you want to display, the one user will be charged on Stripe.
        price: 1200,
        // If you have an anchor price (i.e. $29) that you want to display crossed out, put it here. Otherwise, leave it empty
        priceAnchor: 2000,
        features: [
          {
            name: "1 session (40 min)",
          },
          { name: "Post-session email with tips & next steps" },
          { name: "Free mental health guide" },
          { name: "No ongoing chat access" },
        ],
      },
      {
        // This plan will look different on the pricing page, it will be highlighted. You can only have one plan with isFeatured: true
        isFeatured: true,
        priceId:
          process.env.NODE_ENV === "development"
            ? "price_1O5KtcAxyNprDp7iftKnrrpw"
            : "price_456",
        name: "Advanced Care",
        description: "Best for regular therapy sessions and deeper support",
        price: 4000,
        priceAnchor: 5000,
        features: [
          {
            name: "3 sessions/month",
          },
          { name: "Personalized Wellness Plan" },
          { name: "Coach-moderated chat (non-crisis, async)" },
          { name: "Extra support sessions (scheduled)" },
          { name: "Access to private support community" },
          { name: "Monthly progress report" },
        ],
      },
    ],
  },
  aws: {
    // If you use AWS S3/Cloudfront, put values in here
    bucket: "bucket-name",
    bucketUrl: `https://bucket-name.s3.amazonaws.com/`,
    cdn: "https://cdn-id.cloudfront.net/",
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
    // REQUIRED — the path to log in users. It's use to protect private routes (like /dashboard). It's used in apiClient (/libs/api.js) upon 401 errors from our API
    loginUrl: "/api/auth/signin",
    // REQUIRED — the path you want to redirect users after successfull login (i.e. /dashboard, /private). This is normally a private page for users to manage their accounts. It's used in apiClient (/libs/api.js) upon 401 errors from our API & in ButtonSignin.js
    callbackUrl: "/dashboard",
  },
};

export default config;
