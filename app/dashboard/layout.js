import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/next-auth";

export default async function LayoutPrivate({ children }) {
  const session = await getServerSession(authOptions);

  console.log("🔄 Session in LayoutPrivate:", session);

  if (!session || !session.user?.hasAccess) {
    console.log("🚨 No valid session found! Redirecting to login...");
    redirect("/api/auth/signin");
  }

  return <>{children}</>;
}
