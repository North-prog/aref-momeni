import { getCloudflareContext } from "@opennextjs/cloudflare";

type KV = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
};

export function imageKV() {
  const { env } = getCloudflareContext();
  return (env as unknown as { STORE_KV: KV }).STORE_KV;
}

export async function resolveImage(key: string, fallback: string) {
  const value = await imageKV().get(`image:${key}`);
  return value ? `/api/media/${key}` : fallback;
}
