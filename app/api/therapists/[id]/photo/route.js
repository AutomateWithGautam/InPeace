import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import Therapist from "@/models/Therapist";
import { PUBLIC_FILTER } from "@/libs/publicTherapists";

// A therapist's profile photo as a real image (photos are stored as data URLs), so pages
// and search engines can load and cache it instead of inlining it in the HTML.
export async function GET(_req, { params }) {
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return new NextResponse(null, { status: 404 });
  try {
    await connectMongo();
    const t = await Therapist.findOne({ _id: id, ...PUBLIC_FILTER }).select("photo").lean();
    const m = /^data:(image\/(?:png|jpe?g|webp|gif));base64,(.+)$/.exec(t?.photo || "");
    if (!m) return new NextResponse(null, { status: 404 });
    return new NextResponse(Buffer.from(m[2], "base64"), {
      headers: {
        "Content-Type": m[1],
        // URLs carry ?v=<updatedAt>, so a changed photo gets a new URL.
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e) {
    console.error("[therapist photo]", e.message);
    return new NextResponse(null, { status: 500 });
  }
}
