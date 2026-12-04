import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";
import { verifyWebhook } from "@/libs/calendly";
import { recordBookedSession, recordCanceledSession } from "@/libs/scheduledSessions";

export const dynamic = "force-dynamic";

const safeUri = (v) => (typeof v === "string" && /^https:\/\/api\.calendly\.com\/[\w/-]{1,200}$/.test(v) ? v : null);

// Calendly reports every booking and cancellation on a connected therapist's calendar,
// including ones made straight from their link. ?t= is the therapist it was set up for.
export async function POST(req) {
  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers.get("calendly-webhook-signature"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Bad payload" }, { status: 400 });
  }

  const therapistId = new URL(req.url).searchParams.get("t");
  if (!mongoose.Types.ObjectId.isValid(therapistId)) return NextResponse.json({ received: true });

  try {
    await connectMongo();
    const therapist = await Therapist.findById(therapistId).select("_id +calendlyConnection").lean();
    const conn = therapist?.calendlyConnection;
    // Disconnected (or never connected): ignore what's still in flight.
    if (!conn?.webhookUri) return NextResponse.json({ received: true });

    const p = body.payload || {};
    const event = p.scheduled_event || {};
    // The event must be on this therapist's own Calendly.
    const hosts = (event.event_memberships || []).map((m) => m.user).filter(Boolean);
    if (hosts.length && conn.userUri && !hosts.includes(conn.userUri)) {
      console.error("Calendly webhook: event not hosted by therapist", therapistId);
      return NextResponse.json({ received: true });
    }

    const eventUri = safeUri(event.uri || p.event);
    const inviteeUri = safeUri(p.uri);
    if (!eventUri && !inviteeUri) return NextResponse.json({ received: true });

    if (body.event === "invitee.created" && eventUri) {
      await recordBookedSession({
        therapistId: therapist._id,
        eventUri,
        inviteeUri,
        email: typeof p.email === "string" ? p.email.trim().toLowerCase().slice(0, 254) : null,
        name: typeof p.name === "string" ? p.name.slice(0, 200) : null,
        startTime: event.start_time ? new Date(event.start_time) : null,
        // Our booking page adds utm_content=<bookingId> to the embed.
        bookingHint: p.tracking?.utm_source === "reliefy" ? p.tracking?.utm_content : null,
        oldInviteeUri: safeUri(p.old_invitee),
        source: "webhook",
      });
    } else if (body.event === "invitee.canceled") {
      await recordCanceledSession({ eventUri, inviteeUri, rescheduled: Boolean(p.rescheduled) });
    }
    return NextResponse.json({ received: true });
  } catch (e) {
    // A 5xx makes Calendly retry; counting is idempotent on the event.
    console.error("Calendly webhook error:", e.message);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
