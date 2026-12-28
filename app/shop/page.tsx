import { Header } from "@/components/Header";
import { Shop } from "@/components/Shop";
import { getProducts } from "@/services/product-service";

export const dynamic = "force-dynamic";

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  return <><Header /><main><Shop key={category} products={await getProducts()} full initial={category ?? "All"} /></main></>;
}
