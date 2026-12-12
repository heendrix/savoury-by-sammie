import { NextResponse } from "next/server";
import { guard } from "@/lib/adminGuard";
import { getProducts } from "@/lib/data";
import { CATEGORIES } from "@/lib/menu";

export const dynamic = "force-dynamic";

function clean(b) {
  const name = String(b.name || "").trim().slice(0, 120);
  const price = Math.round(Number(b.price));
  if (!name) return { error: "Name is required." };
  if (!Number.isFinite(price) || price < 0) return { error: "Enter a valid price." };
  if (!CATEGORIES.some((c) => c.slug === b.category)) return { error: "Choose a category." };
  const sizes = (Array.isArray(b.sizes) ? b.sizes : [])
    .map((s) => ({ name: String(s.name || "").trim().slice(0, 40), price: Math.round(Number(s.price)) }))
    .filter((s) => s.name && Number.isFinite(s.price) && s.price >= 0);
  return {
    row: {
      name, price, category: b.category,
      description: String(b.description || "").slice(0, 500),
      image_url: String(b.image_url || ""),
      featured: !!b.featured, best_seller: !!b.best_seller,
      available: b.available !== false, allow_extras: !!b.allow_extras,
      sizes: sizes.length ? sizes : [],
      // With sizes, the base price is the lowest size so "From" displays correctly.
      ...(sizes.length ? { price: Math.min(...sizes.map((s) => s.price)) } : {}),
    },
  };
}

export async function GET() {
  const g = await guard(); if (g.res) return g.res;
  return NextResponse.json({ products: await getProducts({ includeHidden: true }) });
}

export async function POST(req) {
  const g = await guard(); if (g.res) return g.res;
  const c = clean(await req.json().catch(() => ({})));
  if (c.error) return NextResponse.json({ error: c.error }, { status: 400 });
  const id = c.row.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) + "-" + Math.random().toString(36).slice(2, 6);
  const { data: last } = await g.db.from("products").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  const { error } = await g.db.from("products").insert({ id, sort_order: (last?.[0]?.sort_order || 0) + 1, ...c.row });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function PUT(req) {
  const g = await guard(); if (g.res) return g.res;
  const body = await req.json().catch(() => ({}));
  if (!body.id) return NextResponse.json({ error: "Missing product id." }, { status: 400 });
  const c = clean(body);
  if (c.error) return NextResponse.json({ error: c.error }, { status: 400 });
  const { error } = await g.db.from("products").update(c.row).eq("id", body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req) {
  const g = await guard(); if (g.res) return g.res;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing product id." }, { status: 400 });
  const { error } = await g.db.from("products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
