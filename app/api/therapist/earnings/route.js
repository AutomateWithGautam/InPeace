import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import { getSignedInTherapist } from "@/libs/requireTherapist";
import Earning from "@/models/Earning";
import Therapist from "@/models/Therapist";
import config from "@/config";

export const dynamic = "force-dynamic";

// The signed-in therapist's own payout ledger: what's owed, what's been paid out.
export async function GET() {
  // Any signed-in therapist: money owed stays visible even if approval is later revoked.
  const me = await getSignedInTherapist("_id");
  if (!me) return NextResponse.json({ error: "Please sign in as a therapist." }, { status: 401 });
  const therapistId = String(me._id);

  try {
    await connectMongo();
    const tid = new mongoose.Types.ObjectId(therapistId);

    const [totals, recent, hasPayout] = await Promise.all([
      Earning.aggregate([
        { $match: { therapist: tid } },
        { $group: { _id: "$status", amount: { $sum: "$therapistAmount" }, count: { $sum: 1 } } },
      ]),
      Earning.find({ therapist: tid })
        .sort({ receivedAt: -1 })
        .limit(50)
        .select("planName grossAmount platformFee therapistAmount currency receivedAt status paidOutAt payoutReference payoutTo")
        .lean(),
      Therapist.exists({ _id: tid, "payout.method": { $exists: true } }),
    ]);

    const byStatus = Object.fromEntries(totals.map((t) => [t._id, t]));
    return NextResponse.json({
      platformFeePercent: config.payouts?.platformFeePercent ?? 15,
      due: byStatus.due?.amount || 0,
      paidOut: byStatus.paid_out?.amount || 0,
      hasPayoutDetails: Boolean(hasPayout),
      entries: recent.map((e) => ({
        id: String(e._id),
        planName: e.planName,
        grossAmount: e.grossAmount,
        platformFee: e.platformFee,
        therapistAmount: e.therapistAmount,
        currency: e.currency,
        receivedAt: e.receivedAt,
        status: e.status,
        paidOutAt: e.paidOutAt || null,
        payoutReference: e.payoutReference || null,
        payoutTo: e.payoutTo || null,
      })),
    });
  } catch (error) {
    console.error("Error loading earnings:", error);
    return NextResponse.json({ error: "Failed to load earnings" }, { status: 500 });
  }
}
