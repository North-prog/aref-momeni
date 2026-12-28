import { collections, products } from "@/data/mock";
import { resolveImage } from "@/lib/image-store";

export const getProducts = async () => Promise.all(products.map(async product => ({
  ...product,
  images: await Promise.all(product.images.map((image, index) =>
    resolveImage(`product-${product.id}-${index}`, image)
  ))
})));

export const getCollections = async () => Promise.all(collections.map(async collection => ({
  ...collection,
  image: await resolveImage(`collection-${collection.id}`, collection.image)
})));

export const getCampaignImage = async () => resolveImage("campaign", "/art/dress.svg");
