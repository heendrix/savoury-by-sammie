"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "./CartProvider";
import { money } from "@/lib/format";
import { CloseIcon, PlusIcon, MinusIcon, TrashIcon } from "./Icons";
import Placeholder from "./Placeholder";

export function CartLine({ l, setQty, remove, compact }) {
  return (
    <li className="flex gap-3 py-4">
      {l.image ? <img src={l.image} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" /> : <Placeholder className="h-16 w-16 shrink-0 rounded-xl" />}
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-2">
          <p className="font-semibold leading-snug">{l.name}{l.size ? ` (${l.size})` : ""}</p>
          <p className="whitespace-nowrap font-semibold">{money(l.lineTotal)}</p>
        </div>
        <p className="text-sm text-muted">{money(l.unitPrice - l.extras.reduce((s, e) => s + e.price, 0))} each</p>
        {l.extras.length > 0 && (
          <ul className="mt-1 text-sm text-muted">
            {l.extras.map((e) => <li key={e.id}>+ {e.name} ({money(e.price)})</li>)}
          </ul>
        )}
        <div className="mt-2 flex items-center gap-2">
          <button onClick={() => setQty(l.key, l.qty - 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-line hover:bg-blush" aria-label={`Decrease ${l.name}`}><MinusIcon width={16} height={16} /></button>
          <span className="w-6 text-center text-sm font-semibold" aria-live="polite">{l.qty}</span>
          <button onClick={() => setQty(l.key, l.qty + 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-line hover:bg-blush" aria-label={`Increase ${l.name}`}><PlusIcon width={16} height={16} /></button>
          <button onClick={() => remove(l.key)} className="ml-auto flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-blush hover:text-magenta" aria-label={`Remove ${l.name}`}><TrashIcon width={18} height={18} /></button>
        </div>
      </div>
    </li>
  );
}

export default function CartDrawer() {
  const { open, setOpen, lines, subtotal, setQty, remove } = useCart();
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [open, setOpen]);

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-ink/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} />
      <aside role="dialog" aria-label="Shopping cart" className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white transition-transform duration-300 ${open ? "translate-x-0 shadow-2xl" : "translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-serif text-3xl text-magenta">Your cart</h2>
          <button onClick={() => setOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-blush" aria-label="Close cart"><CloseIcon /></button>
        </div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="font-serif text-2xl">Your cart is empty</p>
            <p className="text-sm text-muted">Pick something from the menu and it will show up here.</p>
            <Link href="/menu" onClick={() => setOpen(false)} className="btn btn-primary">Browse the menu</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {lines.map((l) => <CartLine key={l.key} l={l} setQty={setQty} remove={remove} />)}
            </ul>
            <div className="border-t border-line px-5 py-4">
              <div className="mb-3 flex justify-between text-lg font-semibold"><span>Subtotal</span><span>{money(subtotal)}</span></div>
              <p className="mb-3 text-xs text-muted">Delivery fee, if any, is added at checkout.</p>
              <Link href="/checkout" onClick={() => setOpen(false)} className="btn btn-primary w-full">Go to checkout</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
