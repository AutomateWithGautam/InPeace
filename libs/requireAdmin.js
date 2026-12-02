import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/next-auth";

/**
 * Returns the signed-in admin's email, or null. Admins are client accounts
 * (email sign-in) whose email is listed in the ADMIN_EMAILS env var
 * (comma-separated). Therapist accounts are never admins.
 */
export async function getAdminEmail() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.toLowerCase();
  if (!email || session.user.role === "therapist") return null;

  const admins = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(email) ? email : null;
}
