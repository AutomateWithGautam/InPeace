module.exports = {
  siteUrl: process.env.SITE_URL || "https://reliefy.life",
  generateRobotsTxt: true,
  // use this to exclude routes from the sitemap (i.e. a user dashboard). By default, NextJS app router metadata files are excluded (https://nextjs.org/docs/app/api-reference/file-conventions/metadata)
  exclude: [
    "/twitter-image.*",
    "/opengraph-image",
    "/opengraph-image.*",
    "/icon.*",
    "/apple-icon.*",
    // Private or flow-only pages: nothing useful for search engines.
    "/dashboard",
    "/dashboard/*",
    "/therapist-dashboard",
    "/admin/*",
    "/booking-success",
    "/booking-confirmed",
    "/subscription-success",
    "/payment-failed",
    "/confirm-booking",
    "/questionnaire",
    "/therapist-selection",
    "/forgot-password",
    "/reset-password",
    "/therapist-info",
    "/signin",
    "/therapist-signin",
  ],
};
