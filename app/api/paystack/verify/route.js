import { NextResponse } from "next/server";
import { verifyTransaction, settleOrder, paystackConfigured } from "@/lib/paystack";
import { dbConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const reference = new URL(req.url).searchParams.get("reference");
  if (!reference || !paystackConfigured() || !dbConfigured()) {
    return NextResponse.json({ state: "error" }, { status: 400 });
  }
  const res = await verifyTransaction(reference);
  if (!res.status || !res.data) return NextResponse.json({ state: "pending" });
  const r = await settleOrder(reference, res.data);
  return NextResponse.json({ state: r.state, total: r.order?.total, reference });
}
