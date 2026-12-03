import { NextResponse } from "next/server";
import connectMongo from "@/libs/mongoose";
import { getClientUserId } from "@/libs/requireClient";
import User from "@/models/User";

export const dynamic = "force-dynamic";

// { shareCheckins: boolean } — lets the client's therapist see a 2-week check-in summary (never note text).
export async function POST(req) {
  const userId = await getClientUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) ?? {};
  if (typeof body.shareCheckins !== "boolean") {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  try {
    await connectMongo();
    await User.updateOne({ _id: userId }, { $set: { shareCheckinsWithTherapist: body.shareCheckins } });
    return NextResponse.json({ shareCheckins: body.shareCheckins });
  } catch (error) {
    console.error("Error saving preferences:", error);
    return NextResponse.json({ error: "Couldn't save. Please try again." }, { status: 500 });
  }
}
