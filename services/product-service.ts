import { collections, products } from "@/data/mock";
import { resolveImage } from "@/lib/image-store";

export const getProducts = async () => Promise.all(products.map(async product => ({
  ...product,
  images: [
    await resolveImage(`product-${product.id}-0`, product.images[0]),
    await resolveImage(`product-${product.id}-1`, product.images[1])
  ] as [string, string]
})));

export const getCollections = async () => Promise.all(collections.map(async collection => ({
  ...collection,
  image: await resolveImage(`collection-${collection.id}`, collection.image)
})));

export const getCampaignImage = async () => resolveImage("campaign", "/art/dress.svg");
