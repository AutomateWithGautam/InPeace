import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getClientUserId } from "@/libs/requireClient";
import User from "@/models/User";
import { activeSubscriptionPlan, planBlockedReason, unscheduledBooking } from "@/libs/planRules";

export const dynamic = "force-dynamic";

const PLAN_NAMES = ["Community Care", "Starter Care", "Advanced Care"];

// What a signed-in member already has, so the pricing and booking pages can
// show "your current plan" and skip asking for details we already know.
// Signed-out visitors get { signedIn: false }.
export async function GET() {
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ signedIn: false });

  try {
    await connectMongo();
    const user = await User.findById(userId).select("name email phone subscriptionId subscriptionStatus").lean();
    if (!user) return NextResponse.json({ signedIn: false });

    const [current, open] = await Promise.all([activeSubscriptionPlan(user), unscheduledBooking(userId)]);

    return NextResponse.json({
      signedIn: true,
      name: user.name || null,
      email: user.email,
      phone: user.phone || null,
      currentPlan: current,
      blocked: Object.fromEntries(PLAN_NAMES.map((p) => [p, planBlockedReason(current, p)])),
      unscheduled: open
        ? {
            bookingId: String(open._id),
            planName: open.planName,
            sessionsLeft: (open.sessionsTotal || 0) - (open.sessionsUsed || 0),
            therapistName: open.therapist ? `${open.therapist.firstName} ${open.therapist.lastName}`.trim() : null,
          }
        : null,
    });
  } catch (error) {
    console.error("Error loading plans:", error);
    return NextResponse.json({ error: "Failed to load your plan" }, { status: 500 });
  }
}
