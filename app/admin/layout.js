import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/next-auth";
import { getAdminEmail } from "@/libs/requireAdmin";

export const metadata = { title: "Admin | Reliefy", robots: { index: false, follow: false } };

// Admin pages exist only for the accounts in ADMIN_EMAILS (signed in as a member, not a
// therapist). Signed out: sign in first. Signed in as anyone else: a plain 404.
export default async function AdminLayout({ children }) {
  if (await getAdminEmail()) return children;
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/signin?callbackUrl=/admin/therapists");
  notFound();
}
