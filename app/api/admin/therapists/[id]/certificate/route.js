import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectMongo from "@/libs/mongoose";
import { getAdminEmail } from "@/libs/requireAdmin";
import TherapistDocument from "@/models/TherapistDocument";

export const dynamic = "force-dynamic";

// Admin-only view of a therapist's uploaded certificate.
export async function GET(req, { params }) {
  if (!(await getAdminEmail())) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await connectMongo();
  const doc = await TherapistDocument.findOne({ therapist: id, kind: "licence" }).lean();
  if (!doc) return NextResponse.json({ error: "No certificate uploaded" }, { status: 404 });

  const isPdf = doc.mimeType === "application/pdf";
  const safeName = (doc.fileName || "certificate").replace(/[^\w.\- ]/g, "");
  return new NextResponse(Buffer.from(doc.data.buffer || doc.data), {
    headers: {
      "Content-Type": doc.mimeType,
      // PDFs download rather than render in our origin; images (signature-checked on upload) show inline.
      "Content-Disposition": `${isPdf ? "attachment" : "inline"}; filename="${safeName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
    },
  });
}
