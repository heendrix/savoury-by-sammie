import { adminDb } from "./supabase";
import { SEED_PRODUCTS, DEFAULT_SETTINGS } from "./menu";

function normalise(p) {
  return {
    id: p.id,
    name: p.name,
    description: p.description || "",
    category: p.category,
    price: Number(p.price),
    image_url: p.image_url || "",
    featured: !!p.featured,
    best_seller: !!p.best_seller,
    available: p.available !== false,
    allow_extras: !!p.allow_extras,
    sizes: Array.isArray(p.sizes) ? p.sizes : [],
    sort_order: p.sort_order ?? 0,
  };
}

// includeHidden is for the admin dashboard, which also needs unavailable items.
export async function getProducts({ includeHidden = false } = {}) {
  const db = adminDb();
  let rows = SEED_PRODUCTS;
  if (db) {
    const { data, error } = await db.from("products").select("*").order("sort_order", { ascending: true });
    if (!error && data) rows = data;
  }
  const list = rows.map(normalise);
  return includeHidden ? list : list.filter((p) => p.available);
}

export async function getSettings() {
  const db = adminDb();
  const s = { ...DEFAULT_SETTINGS };
  if (db) {
    const { data } = await db.from("settings").select("key,value");
    (data || []).forEach((r) => {
      if (r.key in DEFAULT_SETTINGS) s[r.key] = r.value ?? "";
    });
  }
  // Paystack stays off unless it is switched on in the environment.
  if (process.env.PAYSTACK_ENABLED !== "true") s.paystack_enabled = "false";
  return s;
}

export function digitsOnly(v) {
  return String(v || "").replace(/\D/g, "");
}
