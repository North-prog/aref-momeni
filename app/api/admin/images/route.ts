import { NextRequest, NextResponse } from "next/server";
import { hasAdminSession, sameOrigin } from "@/lib/admin-auth";
import { imageKV } from "@/lib/image-store";
import { products, collections } from "@/data/mock";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const keyIsAllowed = (key: string) =>
  key === "campaign" ||
  products.some(product => [0, 1].some(index => key === `product-${product.id}-${index}`)) ||
  collections.some(collection => key === `collection-${collection.id}`);

async function imageUrl(key: string, fallback: string) {
  return await imageKV().get(`image:${key}`) ? `/api/media/${key}` : fallback;
}

export async function GET(request: NextRequest) {
  if (!(await hasAdminSession(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [productRows, collectionRows, campaign] = await Promise.all([
    Promise.all(products.map(async product => ({
      id: product.id,
      name: product.name,
      images: await Promise.all(product.images.map((image, index) => imageUrl(`product-${product.id}-${index}`, image)))
    }))),
    Promise.all(collections.map(async collection => ({
      id: collection.id,
      name: collection.name,
      image: await imageUrl(`collection-${collection.id}`, collection.image)
    }))),
    imageUrl("campaign", "/art/dress.svg")
  ]);
  return NextResponse.json({ products: productRows, collections: collectionRows, campaign }, { headers: { "cache-control": "no-store" } });
}

export async function PUT(request: NextRequest) {
  if (!(await hasAdminSession(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const raw = await request.text();
    if (raw.length > 2_100_000) return NextResponse.json({ error: "Image is too large. Choose a smaller image." }, { status: 413 });
    const body = JSON.parse(raw) as { key?: string; data?: string };
    if (typeof body.key !== "string" || !keyIsAllowed(body.key)) return NextResponse.json({ error: "Unknown image slot" }, { status: 400 });
    const kv = imageKV();
    if (body.data === "") {
      await kv.delete(`image:${body.key}`);
      return NextResponse.json({ ok: true, restored: true });
    }
    if (typeof body.data !== "string" || body.data.length > 2_000_000 || !/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(body.data)) {
      return NextResponse.json({ error: "Invalid image. Upload a WebP image." }, { status: 400 });
    }
    await kv.put(`image:${body.key}`, body.data);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not save this image" }, { status: 400 });
  }
}
