import { redirect } from "next/navigation";

// The companion now lives in a chat panel on the dashboard. Old links open it there.
export default function CompanionPage() {
  redirect("/dashboard?companion=open");
}
