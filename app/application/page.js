import Application from "@/components/application";

import { getSEOTags } from "@/libs/seo";

export const metadata = getSEOTags({
  title: "Therapist Application | Reliefy",
  description: "Apply to see clients on Reliefy: your licence, approach and availability.",
  canonicalUrlRelative: "/application",
});

export default function ApplicationPage() {
  return <Application />;
}
