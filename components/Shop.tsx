"use client";
import { useEffect, useRef, useState } from "react";
import type { CartLine, Product } from "@/types";
import { loadCart, saveCart } from "@/services/cart-service";

export function Shop({ products, full = false, initial = "All" }: { products: Product[]; full?: boolean; initial?: string }) {
  const [cat, setCat] = useState(initial);
  const [currency, setCurrency] = useState("EUR");
  useEffect(() => { fetch("/api/store", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(v => { if (v?.currency) setCurrency(v.currency); }).catch(() => {}); }, []);
  const symbol = currency === "USD" ? "$" : currency === "EUR" ? "€" : currency === "IRR" ? "R" : "T";
  const [kind, setKind] = useState("All");
  const [q, setQ] = useState("");
  const [size, setSize] = useState("All");
  const [max, setMax] = useState(400);
  const [sort, setSort] = useState("new");
  const [saved, setSaved] = useState<string[]>([]);
  const [onlySaved, setOnlySaved] = useState(false);
  const [view, setView] = useState<Product | null>(null);
  const quick = useRef<HTMLDialogElement>(null);
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem("am-saved") ?? "[]"); if (Array.isArray(v)) setSaved(v); } catch {} }, []);
  useEffect(() => { if (view) quick.current?.showModal(); }, [view]);
  const toggleSaved = (id: string) => {
    const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem("am-saved", JSON.stringify(next)); } catch {}
  };
  const uniq = (a: (string | undefined)[]) => ["All", ...new Set(a.filter((x): x is string => !!x))];
  const kinds = uniq(products.filter((p) => p.category === cat).map((p) => p.sub));
  const shown = !full ? products.slice(0, 4) : products
    .filter((p) => (cat === "All" || p.category === cat) && (kind === "All" || p.sub === kind) && (size === "All" || p.sizes.includes(size))
      && p.price <= max && p.name.toLowerCase().includes(q.trim().toLowerCase()) && (!onlySaved || saved.includes(p.id)))
    .sort((a, b) => sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0);
  const chips = (list: string[], on: string, pick: (v: string) => void) => (
    <div className="flex flex-wrap gap-2 pb-4">{list.map((c) => <button key={c} className="chip" aria-pressed={on === c} onClick={() => pick(c)}>{c}</button>)}</div>
  );
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { setLines(loadCart()); setReady(true); }, []);
  useEffect(() => { if (ready) saveCart(lines); }, [lines, ready]);

  const change = (productId: string, size: string, by: number) =>
    setLines((all) => {
      const found = all.find((l) => l.productId === productId && l.size === size);
      const next = found ? all.map((l) => (l === found ? { ...l, qty: l.qty + by } : l)) : [...all, { productId, size, qty: by }];
      return next.filter((l) => l.qty > 0);
    });
  const items = lines.flatMap((l) => { const p = products.find((x) => x.id === l.productId); return p ? [{ ...l, p }] : []; });
  const count = items.reduce((n, i) => n + i.qty, 0);
  const total = items.reduce((n, i) => n + i.qty * i.p.price, 0);

  return (
    <section id="new" className="wrap section">
      <button className="bag" onClick={() => dialog.current?.showModal()}>Bag ({count})</button>
      <h2 className="h2">{full ? "Shop" : "New arrivals"}</h2>
      {full && <>
        {chips(uniq(products.map((p) => p.category)), cat, (c) => { setCat(c); setKind("All"); })}
        {kinds.length > 1 && chips(kinds, kind, setKind)}
        <div className="filters">
          <input type="search" aria-label="Search products" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
          <label>Size <select value={size} onChange={(e) => setSize(e.target.value)}>{["All", "S", "M", "L", "XL"].map((x) => <option key={x}>{x}</option>)}</select></label>
          <label>Up to {symbol}{max} <input type="range" min={40} max={400} step={10} value={max} onChange={(e) => setMax(+e.target.value)} /></label>
          <label>Sort <select value={sort} onChange={(e) => setSort(e.target.value)}><option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label>
          <button className="chip" aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}>Wishlist ({saved.length})</button>
        </div>
        {shown.length === 0 && <p>No products match. Clear a filter or search for something else.</p>}
      </>}
      <ul className="grid-products">
        {shown.map((p) => (
          <li key={p.id} data-reveal>
            <div className="card">
              <img src={p.images[0]} alt={p.name} loading="lazy" width={800} height={1000} />
              <img src={p.images[1]} alt="" loading="lazy" width={800} height={1000} />
            </div>
            <div className="flex justify-between pt-3"><h3>{p.name}</h3><span>{symbol}{p.price}</span></div>
            <div className="flex gap-2 pt-2" role="group" aria-label={`Add ${p.name} to bag`}>
              <button className="size px-2" onClick={() => setView(p)}>View</button>
              <button className="size" aria-label={`Wishlist ${p.name}`} aria-pressed={saved.includes(p.id)} onClick={() => toggleSaved(p.id)}>{saved.includes(p.id) ? "♥" : "♡"}</button>
              {p.sizes.map((s) => (
                <button key={s} className="size" onClick={() => { change(p.id, s, 1); dialog.current?.showModal(); }}>{s}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <dialog ref={quick} className="quick" aria-label="Quick view" onClose={() => setView(null)} data-lenis-prevent>
        {view && <>
          <button className="size px-3" onClick={() => quick.current?.close()}>Close</button>
          <img src={view.images[0]} alt={view.name} />
          <h3 className="text-2xl">{view.name}</h3>
          <p>{symbol}{view.price}, {view.sub ?? view.category}. Sample product; final details to come.</p>
          <div className="flex gap-2 pt-3">{view.sizes.map((s) => <button key={s} className="size" onClick={() => { change(view.id, s, 1); quick.current?.close(); dialog.current?.showModal(); }}>{s}</button>)}</div>
        </>}
      </dialog>
      <dialog ref={dialog} className="drawer" aria-label="Shopping bag" data-lenis-prevent>
        <div className="flex justify-between"><h2 className="text-3xl font-display">Your bag</h2><button onClick={() => dialog.current?.close()}>Close</button></div>
        {items.length === 0 && <p className="py-8">Your bag is empty. Close this to keep shopping.</p>}
        {items.map((i) => (
          <div key={i.productId + i.size} className="flex gap-4 border-b border-current/15 py-4">
            <img src={i.p.images[0]} alt="" width={64} height={80} />
            <div className="grow"><p>{i.p.name}, {i.size}</p><p>{symbol}{i.p.price * i.qty}</p></div>
            <button className="size" aria-label="Decrease quantity" onClick={() => change(i.productId, i.size, -1)}>−</button>
            <span className="self-center">{i.qty}</span>
            <button className="size" aria-label="Increase quantity" onClick={() => change(i.productId, i.size, 1)}>+</button>
            <button onClick={() => change(i.productId, i.size, -i.qty)}>Remove</button>
          </div>
        ))}
        {items.length > 0 && <><p className="flex justify-between py-6 text-lg"><span>Subtotal</span><span>{symbol}{total}</span></p><button className="cta w-full" disabled>Checkout opens later</button></>}
      </dialog>
    </section>
  );
}
