import { SIDES_CATEGORY } from "./menu";

// Shared by the browser (display) and the server (authority). The server always
// recalculates prices from the catalogue, so a tampered cart cannot change what is charged.
export function priceLine(item, byId) {
  const p = byId[item.productId];
  if (!p || !p.available) return { error: "An item in your cart is no longer available." };
  const qty = Math.floor(Number(item.qty));
  if (!(qty >= 1 && qty <= 50)) return { error: "Invalid quantity." };

  let unit = p.price;
  let size = null;
  if (p.sizes && p.sizes.length) {
    const s = p.sizes.find((x) => x.name === item.size);
    if (!s) return { error: "Please choose a size for " + p.name + "." };
    unit = s.price;
    size = s.name;
  }

  const extras = [];
  const seen = new Set();
  for (const id of item.extras || []) {
    if (seen.has(id)) continue;
    seen.add(id);
    const e = byId[id];
    if (!e || !e.available || e.category !== SIDES_CATEGORY || !p.allow_extras) {
      return { error: "An extra on " + p.name + " is not available." };
    }
    extras.push({ id: e.id, name: e.name, price: e.price });
    unit += e.price;
  }
  return { line: { productId: p.id, name: p.name, size, extras, qty, unitPrice: unit, lineTotal: unit * qty } };
}

export function priceCart(items, products) {
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  if (!Array.isArray(items) || !items.length) return { error: "Your cart is empty." };
  if (items.length > 40) return { error: "Too many items in one order." };
  const lines = [];
  for (const it of items) {
    const r = priceLine(it, byId);
    if (r.error) return { error: r.error };
    lines.push(r.line);
  }
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  return { lines, subtotal };
}

export function deliveryFeeFor(fulfilment, settings) {
  if (fulfilment !== "delivery") return { fee: 0, known: true };
  const raw = String(settings.delivery_fee ?? "").trim();
  if (raw === "") return { fee: 0, known: false };
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return { fee: 0, known: false };
  return { fee: Math.round(n), known: true };
}
