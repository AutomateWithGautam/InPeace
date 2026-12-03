"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

/**
 * What the signed-in member already has (from /api/me/plans): their email and phone,
 * their live monthly plan, which plans they can't buy again, and any paid session
 * still to schedule. `ready` is true once known; signed-out visitors get { signedIn: false }.
 */
export function useMyPlans() {
  const { status } = useSession();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (status === "loading") return;
    if (status !== "authenticated") {
      setData({ signedIn: false });
      return;
    }
    let cancelled = false;
    fetch("/api/me/plans", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { signedIn: false }))
      .catch(() => ({ signedIn: false }))
      .then((d) => !cancelled && setData(d));
    return () => {
      cancelled = true;
    };
  }, [status]);

  return { ready: data !== null, me: data?.signedIn ? data : null };
}
