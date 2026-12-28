export type Product = { id: string; name: string; price: number; category: string; sub?: string; images: [string, string]; sizes: string[] };
export type Collection = { id: string; name: string; image: string };
export type CartLine = { productId: string; size: string; qty: number };
