import { getCloudflareContext } from "@opennextjs/cloudflare";
import { collections as defaultCollections, products as defaultProducts } from "@/data/mock";
import type { Collection, Product } from "@/types";
type KV = { get(key: string): Promise<string | null>; put(key: string, value: string): Promise<void> };
export type StoreSettings = { currency: "USD" | "EUR" | "IRR" | "IRT"; language: "en" | "fa"; heroImage: string };
export type StoreData = { products: Product[]; collections: Collection[]; settings: StoreSettings };
export const defaultSettings: StoreSettings = { currency: "EUR", language: "en", heroImage: "/jacket/front.webp" };
export function storeKV() { const { env } = getCloudflareContext(); return (env as unknown as { STORE_KV: KV }).STORE_KV; }
export async function readStore(): Promise<StoreData> {
  const kv = storeKV();
  const [p,c,s] = await Promise.all([kv.get("store:products"),kv.get("store:collections"),kv.get("store:settings")]);
  return { products:p?JSON.parse(p) as Product[]:defaultProducts, collections:c?JSON.parse(c) as Collection[]:defaultCollections, settings:s?{...defaultSettings,...JSON.parse(s)}:defaultSettings };
}
