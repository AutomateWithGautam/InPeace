import { getSEOTags } from "@/libs/seo";

export const metadata = getSEOTags({
  title: "Sign In | Reliefy",
  description: "Sign in to Reliefy with a one-time email link or Google to see your sessions, check-ins and companion.",
  canonicalUrlRelative: "/signin",
  openGraph: { title: "Sign In | Reliefy", description: "Sign in to Reliefy with a one-time email link or Google to see your sessions, check-ins and companion." },
});

export default function Layout({ children }) {
  return children;
}
