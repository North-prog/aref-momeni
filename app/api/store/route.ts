import { NextResponse } from "next/server";
import { readStore } from "@/lib/store";
export const dynamic = "force-dynamic";
export async function GET() {
  const { settings } = await readStore();
  return NextResponse.json(settings, { headers: { "cache-control": "no-store" } });
}
