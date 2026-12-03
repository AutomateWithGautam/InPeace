import { notFound } from "next/navigation";
import { cache } from "react";
import { getSEOTags } from "@/libs/seo";
import { safeListPublicTherapists } from "@/libs/publicTherapists";
import { TOPICS, topicBySlug } from "@/lib/seoTopics";
import TopicPage from "@/components/TopicPage";

// Only the slugs in lib/seoTopics.js exist; anything else is a 404.
export const dynamicParams = false;
export const revalidate = 3600;

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.slug }));
}

// Matching therapists, or everyone when none match yet (so the page is never empty).
const loadTherapists = cache(async (slug) => {
  const topic = topicBySlug(slug);
  const hasMatch = Object.keys(topic.match).length > 0;
  const matching = await safeListPublicTherapists(topic.match);
  if (!hasMatch || matching.length) return { therapists: matching, matched: true };
  return { therapists: await safeListPublicTherapists({}), matched: false };
});

export async function generateMetadata({ params }) {
  const { topic: slug } = await params;
  const topic = topicBySlug(slug);
  if (!topic) return {};
  const { matched } = await loadTherapists(slug);
  return {
    ...getSEOTags({
      title: topic.title,
      description: topic.description,
      canonicalUrlRelative: `/${topic.slug}`,
      openGraph: { title: topic.h1, description: topic.description },
    }),
    // A specialty page with no therapist for it yet shouldn't be in search results.
    ...(!matched && { robots: { index: false, follow: true } }),
  };
}

export default async function Page({ params }) {
  const { topic: slug } = await params;
  const topic = topicBySlug(slug);
  if (!topic) notFound();
  const { therapists, matched } = await loadTherapists(slug);
  return <TopicPage topic={topic} therapists={therapists} matched={matched} />;
}
