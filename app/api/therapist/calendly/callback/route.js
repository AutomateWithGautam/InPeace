import { NextResponse } from "next/server";
import Therapist from "@/models/Therapist";
import { getSignedInTherapist } from "@/libs/requireTherapist";
import { seal } from "@/libs/secretBox";
import { currentUser, ensureWebhook, exchangeCode, webhookUrl } from "@/libs/calendly";
import { normalizeCalendly } from "@/lib/therapistProfile";

export const dynamic = "force-dynamic";

const PKCE_COOKIE = "cal_pkce";

// Calendly sends the therapist back here after they approve (or decline) access.
export async function GET(req) {
  const url = new URL(req.url);
  const back = (q) => {
    const res = NextResponse.redirect(new URL(`/therapist-dashboard?calendly=${q}`, req.url));
    res.cookies.set(PKCE_COOKIE, "", { path: "/api/therapist/calendly", maxAge: 0 });
    return res;
  };

  const me = await getSignedInTherapist("_id calendly");
  if (!me) return NextResponse.redirect(new URL("/therapist-signin", req.url));

  const code = url.searchParams.get("code");
  if (!code) return back("declined");

  const [owner, verifier] = String(req.cookies.get(PKCE_COOKIE)?.value || "").split(".");
  if (!verifier || owner !== String(me._id)) return back("expired");

  try {
    const token = await exchangeCode(code, verifier);
    const user = await currentUser(token.access_token);
    const organization = token.organization || user.current_organization;
    const webhookUri = await ensureWebhook(token.access_token, {
      organization,
      user: user.uri,
      url: webhookUrl(String(me._id)),
    });

    const set = {
      calendlyConnection: {
        userUri: user.uri,
        organizationUri: organization,
        webhookUri,
        schedulingUrl: user.scheduling_url,
        refreshToken: seal(token.refresh_token),
        connectedAt: new Date(),
      },
    };
    // No booking link yet: start with their Calendly page (they can switch to one event later).
    if (!me.calendly && user.scheduling_url) {
      const link = normalizeCalendly(user.scheduling_url);
      if (!link.error && link.value) set.calendly = link.value;
    }
    await Therapist.updateOne({ _id: me._id }, { $set: set });
    console.log(`Calendly connected for therapist ${me._id}`);
    return back("connected");
  } catch (e) {
    console.error("Calendly connect failed:", e.status || "", e.message);
    return back("failed");
  }
}
