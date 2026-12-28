import { categories } from "@/data/mock";

export function Header({ overlay = false }: { overlay?: boolean }) {
  return (
    <header className={overlay ? "home-header wrap py-5" : "wrap py-5"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a href="/" className="font-display text-2xl tracking-[0.18em]">AREF MOMENI</a>
        <nav className="flex gap-6"><a href="/shop">Shop</a><a href="/#collections">Collections</a><a href="/#about">About</a></nav>
      </div>
      <nav aria-label="Categories" className="flex gap-6 overflow-x-auto pt-4 text-sm">{categories.map((c) => <a key={c} className="shrink-0" href={`/shop?category=${c}`}>{c}</a>)}</nav>
    </header>
  );
}
