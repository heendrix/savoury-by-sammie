import { NextResponse } from "next/server";
import { guard } from "@/lib/adminGuard";
import { getSettings } from "@/lib/data";
import { DEFAULT_SETTINGS } from "@/lib/menu";

export const dynamic = "force-dynamic";

export async function GET() {
  const g = await guard(); if (g.res) return g.res;
  return NextResponse.json({ settings: await getSettings() });
}

export async function PUT(req) {
  const g = await guard(); if (g.res) return g.res;
  const body = await req.json().catch(() => ({}));
  const rows = [];
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (!(key in body)) continue;
    let v = String(body[key] ?? "").trim().slice(0, 500);
    if (key === "whatsapp_number") v = v.replace(/\D/g, "");
    if (key === "delivery_fee" && v !== "" && !(Number(v) >= 0)) return NextResponse.json({ error: "Delivery fee must be a number." }, { status: 400 });
    if (key === "tiktok_url" && v && !/^https?:\/\//i.test(v)) return NextResponse.json({ error: "TikTok link must start with https://" }, { status: 400 });
    rows.push({ key, value: v });
  }
  const { error } = await g.db.from("settings").upsert(rows, { onConflict: "key" });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
