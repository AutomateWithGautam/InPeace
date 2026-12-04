import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/next-auth";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";
import { getSignedInTherapist } from "@/libs/requireTherapist";
import { isRateLimited } from "@/libs/rateLimit";
import { sendPayoutDetailsChangedEmail } from "@/libs/emails";
import { maskAccount, normalizePayout, payoutSummary } from "@/lib/payoutDetails";

export const dynamic = "force-dynamic";

const REAUTH_WINDOW_MS = 30 * 60 * 1000;

// The full account number never leaves the server here: the therapist sees the last 4 digits.
function forTherapist(p) {
  if (!p?.method) return null;
  return {
    method: p.method,
    accountHolder: p.accountHolder,
    upiId: p.method === "upi" ? p.upiId : null,
    accountNumberMasked: p.method === "bank" ? maskAccount(p.accountNumber) : null,
    ifsc: p.method === "bank" ? p.ifsc : null,
    updatedAt: p.updatedAt || null,
  };
}

export async function GET() {
  const me = await getSignedInTherapist("_id");
  if (!me) return NextResponse.json({ error: "Please sign in as a therapist." }, { status: 401 });
  const t = await Therapist.findById(me._id).select("+payout").lean();
  return NextResponse.json({ payout: forTherapist(t?.payout) });
}

// Replaces the saved details. Any signed-in therapist (pending ones too) can set this up early.
export async function PUT(req) {
  const me = await getSignedInTherapist("_id firstName email");
  if (!me) return NextResponse.json({ error: "Please sign in as a therapist." }, { status: 401 });

  const body = (await req.json().catch(() => null)) ?? {};
  const { value, error, field } = normalizePayout(body);
  if (error) return NextResponse.json({ error, field }, { status: 400 });

  await connectMongo();
  // Changing where money goes needs a recent sign-in, so a session left open on a shared
  // or stolen device can't redirect payouts. Adding details the first time doesn't.
  const current = await Therapist.findById(me._id).select("+payout").lean();
  if (current?.payout?.method) {
    const session = await getServerSession(authOptions);
    const authAt = Number(session?.user?.authAt || 0);
    if (Date.now() - authAt > REAUTH_WINDOW_MS) {
      return NextResponse.json(
        { error: "For your security, please sign in again to change your payout details.", code: "reauth" },
        { status: 403 }
      );
    }
  }
  if (await isRateLimited(`payout-details:${me._id}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many changes. Please try again in an hour." }, { status: 429 });
  }

  const payout = { ...value, updatedAt: new Date() };
  await Therapist.updateOne({ _id: me._id }, { $set: { payout } }, { runValidators: true });
  console.log(`Payout details updated for therapist ${me._id} (${value.method})`);

  try {
    await sendPayoutDetailsChangedEmail(me.email, me.firstName, payoutSummary(payout));
  } catch (e) {
    console.error("Payout details email failed:", e.message);
  }

  return NextResponse.json({ payout: forTherapist(payout) });
}
