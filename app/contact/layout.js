import { getSEOTags } from "@/libs/seo";
import config from "@/config";

export const metadata = getSEOTags({
  title: `Contact Us | ${config.appName}`,
  canonicalUrlRelative: "/contact",
});

export default function ContactLayout({ children }) {
  return children;
}
