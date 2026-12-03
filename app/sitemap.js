import config from "@/config";
import { TOPICS } from "@/lib/seoTopics";
import { safeListPublicTherapists } from "@/libs/publicTherapists";

const SITE = `https://${config.domainName}`;
export const revalidate = 3600;

// Public pages only. Checkout steps, dashboards and admin are left out (and noindexed).
export default async function sitemap() {
  const now = new Date();
  const page = (path, priority, changeFrequency = "monthly") => ({ url: `${SITE}${path}`, lastModified: now, changeFrequency, priority });
  const therapists = await safeListPublicTherapists({});
  // Specialty/language pages with no matching therapist yet are noindexed, so leave them out.
  const live = await Promise.all(
    TOPICS.map(async (t) => (Object.keys(t.match).length === 0 || (await safeListPublicTherapists(t.match)).length ? t : null))
  );
  return [
    page("/", 1, "weekly"),
    page("/pricing", 0.9, "monthly"),
    ...live.filter(Boolean).map((t) => page(`/${t.slug}`, 0.8, "weekly")),
    ...therapists.map((t) => page(`/therapist-profile/${t.id}`, 0.7, "weekly")),
    page("/therapist-info", 0.5),
    page("/application", 0.4),
    page("/contact", 0.4),
    page("/privacy-policy", 0.2, "yearly"),
    page("/tos", 0.2, "yearly"),
    page("/Refund-Policy", 0.2, "yearly"),
    page("/Medical-Disclaimer", 0.2, "yearly"),
  ];
}
