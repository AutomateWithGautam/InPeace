import { NextResponse } from "next/server";
import { getSignedInTherapist } from "@/libs/requireTherapist";
import { authorizeUrl, calendlyConfigured, pkcePair } from "@/libs/calendly";

export const dynamic = "force-dynamic";

const PKCE_COOKIE = "cal_pkce";

// Starts "Connect Calendly": sends the therapist to Calendly to approve access.
// The PKCE verifier is kept in a short-lived cookie tied to this therapist, which also
// stops a callback started by someone else from being completed in this browser.
export async function GET(req) {
  const back = (q) => NextResponse.redirect(new URL(`/therapist-dashboard?calendly=${q}`, req.url));
  const me = await getSignedInTherapist("_id");
  if (!me) return NextResponse.redirect(new URL("/therapist-signin", req.url));
  if (!calendlyConfigured()) return back("unavailable");

  const { verifier, challenge } = pkcePair();
  const res = NextResponse.redirect(authorizeUrl(challenge));
  res.cookies.set(PKCE_COOKIE, `${me._id}.${verifier}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/therapist/calendly",
    maxAge: 600,
  });
  return res;
}
