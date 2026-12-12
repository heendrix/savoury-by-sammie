"use client";
import { useState } from "react";
import ProductCard from "./ProductCard";
import { CATEGORIES } from "@/lib/menu";
import { useCart } from "./CartProvider";

export default function MenuBrowser({ initial = "all" }) {
  const { products } = useCart();
  const [cat, setCat] = useState(CATEGORIES.some((c) => c.slug === initial) ? initial : "all");
  const tabs = [{ slug: "all", name: "All" }, ...CATEGORIES];
  const shown = cat === "all" ? CATEGORIES : CATEGORIES.filter((c) => c.slug === cat);

  return (
    <div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Menu categories">
        {tabs.map((t) => (
          <button key={t.slug} role="tab" aria-selected={cat === t.slug} onClick={() => setCat(t.slug)}
            className={`min-h-[44px] shrink-0 rounded-full border px-5 text-sm font-medium transition-colors ${cat === t.slug ? "border-magenta bg-magenta text-white" : "border-line bg-white text-ink hover:bg-blush"}`}>
            {t.name}
          </button>
        ))}
      </div>
      {shown.map((c) => {
        const list = products.filter((p) => p.category === c.slug);
        if (!list.length) return null;
        return (
          <section key={c.slug} className="mt-10">
            <h2 className="font-serif text-3xl font-semibold text-magenta sm:text-4xl">{c.name}</h2>
            <p className="mt-1 text-sm text-muted">{c.blurb}{c.slug === "sides" ? " Order them on their own, or add them to any main meal." : ""}</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        );
      })}
    </div>
  );
}
