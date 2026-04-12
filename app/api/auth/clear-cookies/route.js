import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = cookies();
  const all = cookieStore.getAll();

  const res = NextResponse.json({ cleared: true });

  for (const cookie of all) {
    if (cookie.name.includes("next-auth")) {
      res.cookies.set(cookie.name, "", { maxAge: 0, path: "/" });
    }
  }

  return res;
}
