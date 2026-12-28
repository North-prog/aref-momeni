"use client";

import { useEffect, useState } from "react";
import { products as defaults, collections as defaultCollections } from "@/data/mock";

type ProductRow = { id: string; name: string; images: string[] };
type CollectionRow = { id: string; name: string; image: string };
type PanelData = { products: ProductRow[]; collections: CollectionRow[]; campaign: string };

async function shrink(file: File): Promise<string> {
  const source = await createImageBitmap(file);
  const scale = Math.min(1, 1500 / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(source.width * scale);
  canvas.height = Math.round(source.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image conversion is not available");
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  source.close();
  return new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (!blob) return reject(new Error("Image conversion failed"));
    if (blob.size > 1_500_000) return reject(new Error("Image is too large after compression. Choose a smaller file."));
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the image"));
    reader.readAsDataURL(blob);
  }, "image/webp", 0.78));
}

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [logged, setLogged] = useState(false);
  const [data, setData] = useState<PanelData | null>(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    const response = await fetch("/api/admin/images", { cache: "no-store" });
    if (response.ok) {
      setData(await response.json() as PanelData);
      setLogged(true);
    } else {
      setLogged(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy("login");
    setMessage("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password })
    });
    setPassword("");
    setBusy("");
    if (response.ok) await load();
    else setMessage(response.status === 401 ? "رمز ورود صحیح نیست." : "ورود انجام نشد. تنظیمات سرور را بررسی کن.");
  };

  const upload = async (key: string, file?: File) => {
    if (!file) return;
    setBusy(key);
    setMessage("");
    try {
      const data = await shrink(file);
      const response = await fetch("/api/admin/images", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key, data })
      });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        throw new Error(result.error || "ذخیره تصویر ناموفق بود.");
      }
      await load();
      setMessage("تصویر با موفقیت ذخیره شد.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "خطا در بارگذاری تصویر");
    } finally {
      setBusy("");
    }
  };

  const restore = async (key: string) => {
    if (!confirm("تصویر پیش‌فرض این بخش برگردد؟")) return;
    setBusy(key);
    setMessage("");
    try {
      const response = await fetch("/api/admin/images", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key, data: "" })
      });
      if (!response.ok) throw new Error("بازگردانی تصویر انجام نشد.");
      await load();
      setMessage("تصویر پیش‌فرض برگردانده شد.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "خطا");
    } finally {
      setBusy("");
    }
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setLogged(false);
    setData(null);
  };

  const imageCard = (key: string, title: string, src: string) => (
    <article key={key} className="overflow-hidden border border-white/15 bg-[#191622]">
      <div className="flex min-h-56 items-center justify-center bg-[#211d2b] p-3">
        <img src={src} alt={title} className="max-h-64 max-w-full object-contain" />
      </div>
      <div className="space-y-3 p-4">
        <h3 className="text-sm font-semibold">{title}</h3>
        <div className="flex flex-wrap gap-2">
          <label className="cursor-pointer bg-[#fa1e4e] px-4 py-2 text-sm">
            {busy === key ? "در حال ذخیره..." : "انتخاب تصویر جدید"}
            <input type="file" accept="image/*" className="hidden" disabled={!!busy} onChange={event => {
              const file = event.target.files?.[0];
              event.currentTarget.value = "";
              void upload(key, file);
            }} />
          </label>
          <button type="button" disabled={!!busy} onClick={() => void restore(key)} className="border border-white/25 px-3 py-2 text-sm">بازگردانی پیش‌فرض</button>
        </div>
      </div>
    </article>
  );

  if (!logged) return (
    <main dir="rtl" className="grid min-h-screen place-items-center bg-[#100e17] p-6 text-white">
      <form onSubmit={login} className="w-full max-w-sm space-y-5 border border-[#fa1e4e] p-8">
        <p className="text-xs tracking-[.25em] text-[#fa1e4e]" dir="ltr">AREF MOMENI / CONTROL</p>
        <h1 className="text-3xl font-bold">ورود مدیریت تصاویر</h1>
        <label className="block text-sm">رمز عبور
          <input autoComplete="current-password" type="password" value={password} onChange={event => setPassword(event.target.value)} className="mt-2 w-full bg-[#211d2b] p-3" required />
        </label>
        <button disabled={!!busy} className="w-full bg-[#fa1e4e] p-3">{busy ? "در حال بررسی..." : "ورود"}</button>
        {message && <p role="alert" className="text-sm text-red-300">{message}</p>}
      </form>
    </main>
  );

  if (!data) return <main className="min-h-screen bg-[#100e17] p-8 text-white">در حال بارگذاری...</main>;

  return (
    <main dir="rtl" className="min-h-screen bg-[#100e17] p-4 text-white md:p-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
        <div><p className="text-xs tracking-[.25em] text-[#fa1e4e]" dir="ltr">AREF MOMENI</p><h1 className="text-3xl font-bold">مدیریت تصاویر سایت</h1></div>
        <button onClick={() => void logout()} className="border border-white/30 px-4 py-2">خروج</button>
      </header>
      <p className="mb-8 max-w-3xl text-sm leading-7 text-white/65">این پنل فقط تصاویر محصولات، تصاویر کالکشن‌ها و تصویر بخش پایینی صفحه را تغییر می‌دهد. نام، قیمت، متن‌ها، چیدمان، انیمیشن و سایر تنظیمات سایت از این پنل قابل تغییر نیستند.</p>
      {message && <p role="status" className="mb-6 border border-white/15 p-3 text-sm">{message}</p>}
      <section className="mb-12">
        <h2 className="mb-5 text-2xl font-bold">تصاویر لباس‌ها</h2>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.products.map(product => product.images.map((src, index) =>
            imageCard(`product-${product.id}-${index}`, `${product.name} — تصویر ${index + 1}`, src)
          ))}
        </div>
      </section>
      <section className="mb-12">
        <h2 className="mb-5 text-2xl font-bold">تصاویر کالکشن‌ها</h2>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.collections.map(collection => imageCard(`collection-${collection.id}`, collection.name, collection.image))}
        </div>
      </section>
      <section>
        <h2 className="mb-5 text-2xl font-bold">تصویر بخش پایینی سایت</h2>
        <div className="max-w-xl">{imageCard("campaign", "تصویر کمپین پایین صفحه", data.campaign)}</div>
      </section>
      <p className="mt-10 text-xs text-white/40">تصاویر به WebP فشرده می‌شوند و در فضای ذخیره‌سازی Cloudflare ذخیره می‌شوند.</p>
    </main>
  );
}
