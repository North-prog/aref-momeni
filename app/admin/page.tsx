"use client";
import { useEffect, useState } from "react";
import type { Product, Collection } from "@/types";

type Settings = { currency: "USD" | "EUR" | "IRR" | "IRT"; language: "en" | "fa"; heroImage: string };
type Data = { products: Product[]; collections: Collection[]; settings: Settings };
const money = (v: string) => v;
async function shrink(file: File): Promise<string> {
  const source = await createImageBitmap(file);
  const scale = Math.min(1, 1500 / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(source.width * scale); canvas.height = Math.round(source.height * scale);
  canvas.getContext("2d")!.drawImage(source, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob(async blob => {
    if (!blob) return reject(new Error("Image conversion failed"));
    if (blob.size > 2_000_000) return reject(new Error("Image is still too large; choose a smaller image"));
    const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error("Image read failed")); reader.readAsDataURL(blob);
  }, "image/webp", .78));
}
export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [logged, setLogged] = useState(false);
  const [data, setData] = useState<Data | null>(null);
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState<"products"|"settings">("products");
  const [newProduct, setNewProduct] = useState(false);
  const load = async () => {
    const r = await fetch("/api/admin/data", { cache: "no-store" });
    if (r.ok) { const d = await r.json() as Data; setData(d); setSelected(d.products[0]?.id ?? ""); setLogged(true); }
    else setLogged(false);
  };
  useEffect(() => { void load(); }, []);
  const login = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMessage("");
    const r = await fetch("/api/admin/login", { method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({password}) });
    setBusy(false); setPassword("");
    if (r.ok) await load(); else setMessage("رمز ورود صحیح نیست یا سرویس آماده نیست.");
  };
  const save = async () => {
    if (!data) return; setBusy(true); setMessage("");
    const r = await fetch("/api/admin/data", { method:"PUT", headers:{"content-type":"application/json"}, body:JSON.stringify(data) });
    setBusy(false); setMessage(r.ok ? "تغییرات ذخیره شد." : (await r.json()).error || "ذخیره انجام نشد.");
  };
  const updateProduct = (patch: Partial<Product>) => setData(d => d ? ({...d, products:d.products.map(p => p.id===selected ? {...p,...patch} : p)}) : d);
  const current = data?.products.find(p=>p.id===selected);
  const upload = async (file: File, target: "product0"|"product1"|"hero") => {
    try {
      const url = await shrink(file);
      if (!data) return;
      if (target === "hero") setData({...data,settings:{...data.settings,heroImage:url}});
      else if (current) updateProduct({images: target==="product0" ? [url,current.images[1]] : [current.images[0],url]});
      setMessage("تصویر آماده است؛ برای ثبت نهایی «ذخیره تغییرات» را بزن.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "خطای تصویر"); }
  };
  if (!logged) return <main className="min-h-screen grid place-items-center p-6 bg-[#100e17] text-white"><form onSubmit={login} className="w-full max-w-sm border border-[#fa1e4e] p-8 space-y-5"><p className="text-xs tracking-[.3em] text-[#fa1e4e]">AREF MOMENI / CONTROL</p><h1 className="text-3xl">Admin access</h1><label className="block text-sm">Password<input autoComplete="current-password" type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full bg-[#211d2b] p-3" required /></label><button disabled={busy} className="w-full bg-[#fa1e4e] p-3">{busy?"Checking…":"Sign in"}</button>{message && <p role="alert" className="text-sm text-red-300">{message}</p>}</form></main>;
  if (!data) return <main className="p-8">Loading admin…</main>;
  return <main dir={data.settings.language==="fa"?"rtl":"ltr"} className="min-h-screen bg-[#100e17] text-white p-4 md:p-8">
    <header className="flex flex-wrap justify-between items-center gap-4 border-b border-white/15 pb-6"><div><p className="text-xs tracking-[.3em] text-[#fa1e4e]">AREF MOMENI</p><h1 className="text-3xl font-bold">Control panel</h1></div><div className="flex gap-2"><button onClick={save} disabled={busy} className="bg-[#fa1e4e] px-5 py-3">{busy?"Saving…":"Save changes"}</button><button onClick={async()=>{await fetch("/api/admin/logout",{method:"POST"});setLogged(false);}} className="border border-white/30 px-4">Logout</button></div></header>
    <nav className="flex gap-3 py-6"><button onClick={()=>setTab("products")} className={tab==="products"?"bg-[#fa1e4e] px-4 py-2":"border border-white/20 px-4 py-2"}>Products ({data.products.length})</button><button onClick={()=>setTab("settings")} className={tab==="settings"?"bg-[#fa1e4e] px-4 py-2":"border border-white/20 px-4 py-2"}>Store settings</button></nav>
    {message && <p role="status" className="mb-4 text-sm text-emerald-300">{message}</p>}
    {tab==="products" ? <section className="grid gap-6 lg:grid-cols-[260px_1fr]"><aside className="space-y-2"><button onClick={()=>{const id="product-"+crypto.randomUUID().slice(0,8);setData({...data,products:[...data.products,{id,name:"New product",price:0,category:"T-Shirts",sizes:["S","M","L","XL"],images:["/art/tee.svg","/art/tee2.svg"]}]});setSelected(id);}} className="w-full border border-[#fa1e4e] p-3">+ Add product</button>{data.products.map(p=><button key={p.id} onClick={()=>setSelected(p.id)} className={"block w-full text-left p-3 "+(selected===p.id?"bg-[#302638] border-l-2 border-[#fa1e4e]":"bg-[#1a1722]")}>{p.name}<small className="block opacity-60">{p.category}</small></button>)}</aside>
      {current ? <div className="grid gap-4 md:grid-cols-2 content-start"><label className="text-sm">Product name<input value={current.name} onChange={e=>updateProduct({name:e.target.value})} className="mt-1 w-full bg-[#211d2b] p-3"/></label><label className="text-sm">Price<input type="number" min="0" value={current.price} onChange={e=>updateProduct({price:Number(e.target.value)})} className="mt-1 w-full bg-[#211d2b] p-3"/></label><label className="text-sm">Category<input value={current.category} onChange={e=>updateProduct({category:e.target.value})} className="mt-1 w-full bg-[#211d2b] p-3"/></label><label className="text-sm">Subcategory<input value={current.sub??""} onChange={e=>updateProduct({sub:e.target.value})} className="mt-1 w-full bg-[#211d2b] p-3"/></label><label className="text-sm md:col-span-2">Sizes (comma separated)<input value={current.sizes.join(", ")} onChange={e=>updateProduct({sizes:e.target.value.split(",").map(x=>x.trim()).filter(Boolean)})} className="mt-1 w-full bg-[#211d2b] p-3"/></label>
      {current.images.map((img,i)=><div key={i} className="space-y-2"><p className="text-sm">Product image {i+1}</p><img src={img} className="h-52 w-full bg-[#211d2b] object-contain"/><label className="inline-block border border-white/30 px-4 py-2">Upload image<input type="file" accept="image/*" className="hidden" onChange={e=>{const f=e.target.files?.[0];if(f)void upload(f,i===0?"product0":"product1");}}/></label></div>)}
      <button onClick={()=>{if(confirm("Delete this product?")){setData({...data,products:data.products.filter(p=>p.id!==selected)});setSelected(data.products.find(p=>p.id!==selected)?.id??"");}}} className="border border-red-500 text-red-300 p-3 md:col-span-2">Delete product</button></div> : <p>Select a product or add a new one.</p>}
    </section> : <section className="max-w-2xl space-y-6"><label className="block">Currency<select value={data.settings.currency} onChange={e=>setData({...data,settings:{...data.settings,currency:e.target.value as Settings["currency"]}})} className="mt-2 block w-full bg-[#211d2b] p-3"><option value="USD">$ — USD</option><option value="EUR">€ — EUR</option><option value="IRR">R — Rial</option><option value="IRT">T — Toman</option></select></label><label className="block">Default language<select value={data.settings.language} onChange={e=>setData({...data,settings:{...data.settings,language:e.target.value as Settings["language"]}})} className="mt-2 block w-full bg-[#211d2b] p-3"><option value="en">English</option><option value="fa">فارسی</option></select></label><div><p className="mb-2">Homepage hero image</p><img src={data.settings.heroImage} className="h-56 w-full bg-[#211d2b] object-contain"/><label className="inline-block border border-white/30 px-4 py-2">Upload hero image<input type="file" accept="image/*" className="hidden" onChange={e=>{const f=e.target.files?.[0];if(f)void upload(f,"hero");}}/></label></div><p className="text-sm opacity-60">Images are converted to WebP in your browser before upload. Save changes to persist them in Cloudflare KV.</p></section>}
  </main>;
}
