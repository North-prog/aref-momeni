import { Header } from "@/components/Header";
import { Motion } from "@/components/Motion";
import { Newsletter } from "@/components/Newsletter";
import { Stage } from "@/components/Stage";
import { Shop } from "@/components/Shop";
import { getCampaignImage, getCollections, getProducts } from "@/services/product-service";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [products, collections, campaignImage] = await Promise.all([getProducts(), getCollections(), getCampaignImage()]);
  return (
    <>
      <p className="bg-ink py-2 text-center text-sm text-paper">Preview store: products and prices are samples</p>
      <Header />
      <main>
        <Stage />
        <section id="collections" className="collections">
          <div className="track">
            <h2 className="h2 shrink-0 self-center">Collections</h2>
            {collections.map((c) => <figure key={c.id}><img src={c.image} alt="" /><figcaption>{c.name}</figcaption></figure>)}
          </div>
        </section>
        <Shop products={products} />
        <section id="about" className="wrap section"><p data-reveal className="statement">Fewer pieces, considered longer. Clothes with a clear line that stay in your wardrobe past the season.</p></section>
        <section className="campaign"><img src={campaignImage} alt="Featured collection" loading="lazy" /></section>
        <Newsletter />
      </main>
      <footer className="bg-ink text-paper"><div className="wrap py-14"><p className="font-display text-[9vw] leading-none">AREF MOMENI</p><p className="pt-6">© 2026 AREF MOMENI</p></div></footer>
      <Motion />
    </>
  );
}
