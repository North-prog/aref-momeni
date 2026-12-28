import type { Collection, Product } from "@/types";
export const categories = ["Trousers", "Jackets", "Sweatshirts", "Hoodies", "T-Shirts", "Shirts"];
const s = ["S", "M", "L", "XL"];
const p = (id: string, name: string, price: number, category: string, art: string, sub?: string): Product =>
  ({ id, name, price, category, sub, sizes: s, images: [`/art/${art}.svg`, `/art/${art}2.svg`] });
export const products: Product[] = [
  { ...p("puffer", "Puffer jacket", 240, "Jackets", "coat"), images: ["/jacket/front.webp", "/jacket/front.webp"] },
  p("straight-jeans", "Straight jeans", 110, "Trousers", "trousers", "Jeans"),
  p("boxy-tee", "Boxy cotton tee", 45, "T-Shirts", "tee"),
  p("heavy-hoodie", "Heavyweight hoodie", 120, "Hoodies", "hoodie"),
  p("cargo", "Utility cargo trousers", 125, "Trousers", "trousers", "Cargo"),
  p("jogger", "Fleece joggers", 85, "Trousers", "trousers", "Joggers"),
  p("chino", "Cotton chinos", 95, "Trousers", "trousers", "Chinos"),
  p("crew", "Crew sweatshirt", 90, "Sweatshirts", "sweat"),
  p("oxford", "Oxford shirt", 80, "Shirts", "shirt"),
  p("car-coat", "Belted car coat", 380, "Jackets", "coat"),
];
export const collections: Collection[] = [
  { id: "stone", name: "Stone", image: "/art/coat.svg" },
  { id: "night", name: "Night", image: "/art/dress.svg" },
  { id: "plain", name: "Plain", image: "/art/tee.svg" },
  { id: "ivory", name: "Ivory", image: "/art/dress2.svg" },
];
