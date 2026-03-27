"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";

function DashboardContent() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailFromQuery = searchParams.get("email");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUserSession = async () => {
      if (session?.user?.hasAccess) {
        setLoading(false);
        return;
      }

      if (emailFromQuery) {
        const res = await fetch(`/api/auth/session?email=${emailFromQuery}`);
        const data = await res.json();

        if (data.user) {
          await update({
            user: {
              id: data.user.id,
              email: data.user.email,
              hasAccess: data.user.hasAccess,
            },
          });
          router.replace("/dashboard"); // Remove email query param
        } else {
          signIn(); // Redirect to sign-in if no valid session
        }
      } else {
        signIn();
      }
    };

    checkUserSession();
  }, [session, emailFromQuery, update, router]);

  if (loading || status === "loading") return <p>Loading...</p>;

  if (!session?.user?.hasAccess) {
    return <div>User not authenticated</div>;
  }

  return <div>Welcome {session.user.email}!</div>;
}

export default function Dashboard() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <DashboardContent />
    </Suspense>
  );
}
