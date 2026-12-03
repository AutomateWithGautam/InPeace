import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import { getAdminEmail } from "@/libs/requireAdmin";
import Earning from "@/models/Earning";
import Therapist from "@/models/Therapist";
import { payoutSummary } from "@/lib/payoutDetails";

export const dynamic = "force-dynamic";

const round2 = (n) => Math.round(n * 100) / 100;

// What Reliefy owes each therapist right now (all "due" ledger rows).
export async function GET() {
  if (!(await getAdminEmail())) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    await connectMongo();
    const [due, totals] = await Promise.all([
      Earning.aggregate([
        { $match: { status: "due" } },
        {
          $group: {
            _id: "$therapist",
            amount: { $sum: "$therapistAmount" },
            gross: { $sum: "$grossAmount" },
            fee: { $sum: "$platformFee" },
            count: { $sum: 1 },
            oldest: { $min: "$receivedAt" },
          },
        },
        { $sort: { oldest: 1 } },
      ]),
      Earning.aggregate([
        { $group: { _id: "$status", gross: { $sum: "$grossAmount" }, fee: { $sum: "$platformFee" }, owed: { $sum: "$therapistAmount" } } },
      ]),
    ]);

    const therapists = await Therapist.find({ _id: { $in: due.map((d) => d._id) } })
      .select("firstName lastName email +payout")
      .lean();
    const byId = Object.fromEntries(therapists.map((t) => [String(t._id), t]));
    const sum = (k) => round2(totals.reduce((a, t) => a + (t[k] || 0), 0));

    return NextResponse.json({
      summary: {
        received: sum("gross"),
        platformFees: sum("fee"),
        owedNow: round2(totals.find((t) => t._id === "due")?.owed || 0),
        paidOut: round2(totals.find((t) => t._id === "paid_out")?.owed || 0),
      },
      payouts: due.map((d) => {
        const t = byId[String(d._id)];
        return {
          therapistId: String(d._id),
          name: t ? `${t.firstName || ""} ${t.lastName || ""}`.trim() : "(deleted therapist)",
          email: t?.email || "",
          amount: round2(d.amount),
          gross: round2(d.gross),
          fee: round2(d.fee),
          payments: d.count,
          oldest: d.oldest,
          // Full details: the admin needs them to send the money.
          payout: t?.payout?.method
            ? {
                method: t.payout.method,
                accountHolder: t.payout.accountHolder,
                upiId: t.payout.upiId || null,
                accountNumber: t.payout.accountNumber || null,
                ifsc: t.payout.ifsc || null,
                updatedAt: t.payout.updatedAt || null,
              }
            : null,
        };
      }),
    });
  } catch (error) {
    console.error("Admin payouts GET error:", error);
    return NextResponse.json({ error: "Failed to load payouts" }, { status: 500 });
  }
}

// Mark everything currently due to one therapist as paid out (after you've sent the money).
export async function POST(req) {
  const admin = await getAdminEmail();
  if (!admin) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const body = (await req.json().catch(() => null)) ?? {};
    const therapistId = String(body.therapistId || "");
    const reference = String(body.reference || "").trim().slice(0, 120);
    // Guards against marking rows that arrived after the admin looked at the total.
    const expectedAmount = Number(body.expectedAmount);

    if (!mongoose.Types.ObjectId.isValid(therapistId)) {
      return NextResponse.json({ error: "Invalid therapist" }, { status: 400 });
    }
    if (!reference) {
      return NextResponse.json({ error: "Add the bank/UPI transfer reference" }, { status: 400 });
    }

    await connectMongo();
    const therapist = await Therapist.findById(therapistId).select("+payout").lean();
    const rows = await Earning.find({ therapist: therapistId, status: "due" }).select("_id therapistAmount").lean();
    if (!rows.length) {
      return NextResponse.json({ error: "Nothing due for this therapist" }, { status: 409 });
    }
    const total = round2(rows.reduce((a, r) => a + r.therapistAmount, 0));
    if (Number.isFinite(expectedAmount) && round2(expectedAmount) !== total) {
      return NextResponse.json(
        { error: "The amount due changed since you loaded this page. Refresh and check again." },
        { status: 409 }
      );
    }

    const result = await Earning.updateMany(
      { _id: { $in: rows.map((r) => r._id) }, status: "due" },
      {
        $set: {
          status: "paid_out",
          paidOutAt: new Date(),
          payoutReference: reference,
          ...(therapist?.payout?.method && { payoutTo: payoutSummary(therapist.payout) }),
        },
      }
    );
    console.log(`Payout marked by ${admin}: therapist ${therapistId}, ${result.modifiedCount} rows, ₹${total}, ref ${reference}`);

    return NextResponse.json({ marked: result.modifiedCount, amount: total });
  } catch (error) {
    console.error("Admin payouts POST error:", error);
    return NextResponse.json({ error: "Failed to mark payout" }, { status: 500 });
  }
}
