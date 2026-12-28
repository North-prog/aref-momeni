import { NextRequest, NextResponse } from "next/server";
import { imageKV } from "@/lib/image-store";
import { products, collections } from "@/data/mock";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function keyIsAllowed(key: string) {
  return key === "campaign" ||
    products.some(product => [0, 1].some(index => key === `product-${product.id}-${index}`)) ||
    collections.some(collection => key === `collection-${collection.id}`);
}

export async function GET(_request: NextRequest, context: { params: Promise<{ key: string }> }) {
  const { key } = await context.params;
  if (!keyIsAllowed(key)) return new NextResponse("Not found", { status: 404 });
  const stored = await imageKV().get(`image:${key}`);
  const match = stored?.match(/^data:image\/webp;base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return new NextResponse("Not found", { status: 404 });
  const bytes = Uint8Array.from(atob(match[1]), character => character.charCodeAt(0));
  return new NextResponse(bytes, {
    headers: {
      "content-type": "image/webp",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}
