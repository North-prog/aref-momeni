import type { CartLine } from "@/types";
const KEY = "am-bag";
export function loadCart(): CartLine[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((l) => l && typeof l.productId === "string" && typeof l.size === "string" && l.qty > 0) : [];
  } catch { return []; }
}
export function saveCart(lines: CartLine[]) { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {} }
