"use client";
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { priceLine } from "@/lib/pricing";

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
const KEY = "sbs_cart_v1";

const keyOf = (i) => [i.productId, i.size || "", [...(i.extras || [])].sort().join("+")].join("|");

export default function CartProvider({ products, settings, children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const byId = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (Array.isArray(saved)) setItems(saved);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items, ready]);

  const add = useCallback((item) => {
    const entry = { productId: item.productId, size: item.size || null, extras: item.extras || [], qty: item.qty || 1 };
    const key = keyOf(entry);
    setItems((cur) => {
      const found = cur.find((c) => keyOf(c) === key);
      if (found) return cur.map((c) => (keyOf(c) === key ? { ...c, qty: Math.min(50, c.qty + entry.qty) } : c));
      return [...cur, entry];
    });
    setOpen(true);
  }, []);
  const setQty = useCallback((key, qty) => setItems((cur) => cur.flatMap((c) => (keyOf(c) !== key ? [c] : qty < 1 ? [] : [{ ...c, qty: Math.min(50, qty) }]))), []);
  const remove = useCallback((key) => setItems((cur) => cur.filter((c) => keyOf(c) !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  // Display prices come from the live catalogue. Items that are no longer available are dropped from view.
  const lines = useMemo(() => items.flatMap((it) => {
    const r = priceLine(it, byId);
    return r.line ? [{ ...r.line, key: keyOf(it), image: byId[it.productId]?.image_url }] : [];
  }), [items, byId]);
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const cartItems = items.filter((it) => priceLine(it, byId).line);

  return (
    <Ctx.Provider value={{ products, settings, byId, lines, cartItems, subtotal, count, add, setQty, remove, clear, open, setOpen, ready }}>
      {children}
    </Ctx.Provider>
  );
}
