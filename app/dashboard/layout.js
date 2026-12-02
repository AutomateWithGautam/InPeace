import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/next-auth";

// Any signed-in client can open their dashboard — the page itself shows what
// their plan includes. Therapists have their own dashboard.
export default async function LayoutPrivate({ children }) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/signin?callbackUrl=/dashboard");
  }

  if (session.user.role === "therapist") {
    redirect("/therapist-dashboard");
  }

  return <>{children}</>;
}
