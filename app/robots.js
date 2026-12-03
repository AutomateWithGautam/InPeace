import config from "@/config";

const SITE = `https://${config.domainName}`;

// Search and AI crawlers are welcome on public pages; private areas and APIs are not.
export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/therapists/"],
        disallow: ["/api/", "/dashboard", "/therapist-dashboard", "/admin"],
      },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
