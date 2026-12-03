import { getSEOTags } from "@/libs/seo";

export const metadata = getSEOTags({
  title: "Join Reliefy as a Therapist",
  description: "Licensed therapists and counsellors: create your Reliefy account and see clients online across India.",
  canonicalUrlRelative: "/therapist-info",
  openGraph: { title: "Join Reliefy as a Therapist", description: "Licensed therapists and counsellors: create your Reliefy account and see clients online across India." },
});

export default function Layout({ children }) {
  return children;
}
