import { getSEOTags } from "@/libs/seo";

export const metadata = getSEOTags({
  title: "Therapist Sign In | Reliefy",
  description: "Sign in to your Reliefy therapist dashboard.",
  canonicalUrlRelative: "/therapist-signin",
  openGraph: { title: "Therapist Sign In | Reliefy", description: "Sign in to your Reliefy therapist dashboard." },
});

export default function Layout({ children }) {
  return children;
}
