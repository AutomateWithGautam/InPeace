import { getSEOTags } from "@/libs/seo";

export const metadata = getSEOTags({
  title: "Therapist Profile | Reliefy",
  description: "Meet a Reliefy therapist: their approach, specialties and languages.",
  openGraph: { title: "Therapist Profile | Reliefy", description: "Meet a Reliefy therapist: their approach, specialties and languages." },
});

export default function Layout({ children }) {
  return children;
}
