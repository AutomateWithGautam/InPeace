import { NextResponse } from "next/server";
import Therapist from "@/models/Therapist";
import { getSignedInTherapist } from "@/libs/requireTherapist";
import { open } from "@/libs/secretBox";
import { calendlyConfigured, deleteWebhook, refreshAccess, revokeToken } from "@/libs/calendly";

export const dynamic = "force-dynamic";

// Whether this therapist's Calendly is connected.
export async function GET() {
  const me = await getSignedInTherapist("_id");
  if (!me) return NextResponse.json({ error: "Please sign in as a therapist." }, { status: 401 });
  const t = await Therapist.findById(me._id).select("+calendlyConnection").lean();
  const c = t?.calendlyConnection;
  return NextResponse.json({
    available: calendlyConfigured(),
    connected: Boolean(c?.webhookUri),
    connectedAt: c?.connectedAt || null,
    schedulingUrl: c?.schedulingUrl || null,
  });
}

// Disconnect: stop the webhook and revoke our access. Cleared on our side even if
// Calendly can't be reached (its webhook calls are then ignored).
export async function DELETE() {
  const me = await getSignedInTherapist("_id");
  if (!me) return NextResponse.json({ error: "Please sign in as a therapist." }, { status: 401 });
  const t = await Therapist.findById(me._id).select("+calendlyConnection").lean();
  const c = t?.calendlyConnection;
  if (c) {
    try {
      const refresh = open(c.refreshToken);
      if (refresh) {
        const token = await refreshAccess(refresh);
        if (c.webhookUri) await deleteWebhook(token.access_token, c.webhookUri);
        await revokeToken(token.refresh_token);
      }
    } catch (e) {
      console.error("Calendly disconnect cleanup failed:", e.status || "", e.message);
    }
  }
  await Therapist.updateOne({ _id: me._id }, { $unset: { calendlyConnection: 1 } });
  return NextResponse.json({ connected: false });
}
