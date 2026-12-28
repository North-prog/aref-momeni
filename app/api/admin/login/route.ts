import { NextRequest, NextResponse } from "next/server";
import { createSession, setSessionCookie, verifyPassword, sameOrigin } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const body = await request.json() as { password?: string };
    if (typeof body.password !== "string" || body.password.length > 256 || !(await verifyPassword(body.password))) {
      return NextResponse.json({ error: "رمز ورود اشتباه است" }, { status: 401 });
    }
    const response = NextResponse.json({ ok: true });
    setSessionCookie(response, await createSession());
    return response;
  } catch {
    return NextResponse.json({ error: "Admin authentication is not configured" }, { status: 500 });
  }
}
