import { readStore } from "@/lib/store";
export const getProducts = async () => (await readStore()).products;
export const getCollections = async () => (await readStore()).collections;
export const getSettings = async () => (await readStore()).settings;
