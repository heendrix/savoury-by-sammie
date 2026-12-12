"use client";
import { useState } from "react";
import { useCart } from "./CartProvider";
import { money } from "@/lib/format";
import { SIDES_CATEGORY } from "@/lib/menu";
import Placeholder from "./Placeholder";
import { CloseIcon, PlusIcon, MinusIcon } from "./Icons";

function OptionsModal({ product, onClose }) {
  const { products, add } = useCart();
  const sides = products.filter((p) => p.category === SIDES_CATEGORY && p.available);
  const [size, setSize] = useState(product.sizes?.[0]?.name || null);
  const [extras, setExtras] = useState([]);
  const [qty, setQty] = useState(1);

  const base = product.sizes?.length ? product.sizes.find((s) => s.name === size)?.price ?? 0 : product.price;
  const extrasTotal = extras.reduce((s, id) => s + (sides.find((x) => x.id === id)?.price || 0), 0);
  const total = (base + extrasTotal) * qty;
  const toggle = (id) => setExtras((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-label={product.name} onClick={(e) => e.stopPropagation()} className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-3xl leading-tight text-magenta">{product.name}</h3>
            <p className="mt-1 text-sm text-muted">{product.description}</p>
          </div>
          <button onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-blush" aria-label="Close"><CloseIcon /></button>
        </div>

        {product.sizes?.length > 0 && (
          <fieldset className="mt-5">
            <legend className="label">Choose a size</legend>
            <div className="grid grid-cols-2 gap-2">
              {product.sizes.map((s) => (
                <label key={s.name} className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 ${size === s.name ? "border-magenta bg-blush" : "border-line"}`}>
                  <span className="flex items-center gap-2"><input type="radio" name="size" checked={size === s.name} onChange={() => setSize(s.name)} className="accent-magenta" />{s.name}</span>
                  <span className="text-sm font-semibold">{money(s.price)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {product.allow_extras && sides.length > 0 && (
          <fieldset className="mt-5">
            <legend className="label">Add extras (optional)</legend>
            <div className="space-y-2">
              {sides.map((s) => (
                <label key={s.id} className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 ${extras.includes(s.id) ? "border-magenta bg-blush" : "border-line"}`}>
                  <span className="flex items-center gap-3"><input type="checkbox" checked={extras.includes(s.id)} onChange={() => toggle(s.id)} className="h-4 w-4 accent-magenta" />{s.name}</span>
                  <span className="text-sm font-semibold">+{money(s.price)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className="mt-6 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-11 w-11 items-center justify-center rounded-full border border-line hover:bg-blush" aria-label="Decrease quantity"><MinusIcon width={16} height={16} /></button>
            <span className="w-6 text-center font-semibold" aria-live="polite">{qty}</span>
            <button onClick={() => setQty((q) => Math.min(50, q + 1))} className="flex h-11 w-11 items-center justify-center rounded-full border border-line hover:bg-blush" aria-label="Increase quantity"><PlusIcon width={16} height={16} /></button>
          </div>
          <button onClick={() => { add({ productId: product.id, size, extras, qty }); onClose(); }} className="btn btn-primary flex-1">Add to cart  {money(total)}</button>
        </div>
      </div>
    </div>
  );
}

export default function ProductCard({ product, className = "" }) {
  const { add } = useCart();
  const [modal, setModal] = useState(false);
  const needsOptions = (product.sizes?.length || 0) > 0 || product.allow_extras;
  const from = product.sizes?.length ? Math.min(...product.sizes.map((s) => s.price)) : null;

  return (
    <article className={`flex flex-col overflow-hidden rounded-3xl border border-line bg-white ${className}`}>
      <div className="aspect-[4/3] w-full overflow-hidden bg-blush">
        {product.image_url ? <img src={product.image_url} alt={product.name} loading="lazy" className="h-full w-full object-cover" /> : <Placeholder className="h-full w-full" />}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-2xl leading-tight text-magenta">{product.name}</h3>
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{product.description}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-lg font-semibold">{from !== null ? <><span className="text-sm font-medium text-muted">From </span>{money(from)}</> : money(product.price)}</p>
          <button onClick={() => (needsOptions ? setModal(true) : add({ productId: product.id, qty: 1 }))} className="btn btn-primary !px-5">Add to cart</button>
        </div>
      </div>
      {modal && <OptionsModal product={product} onClose={() => setModal(false)} />}
    </article>
  );
}
