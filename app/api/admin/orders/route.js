import { NextResponse } from "next/server";
import { guard } from "@/lib/adminGuard";

export const dynamic = "force-dynamic";
const ORDER_STATUSES = ["pending", "confirmed", "preparing", "ready_for_pickup", "out_for_delivery", "completed", "cancelled"];

export async function GET() {
  const g = await guard(); if (g.res) return g.res;
  const { data, error } = await g.db.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ orders: data });
}

export async function PATCH(req) {
  const g = await guard(); if (g.res) return g.res;
  const { id, status } = await req.json().catch(() => ({}));
  if (!id || !ORDER_STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  const { error } = await g.db.from("orders").update({ status }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
