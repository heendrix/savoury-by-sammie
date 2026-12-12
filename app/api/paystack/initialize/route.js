import { NextResponse } from "next/server";
import { prepareOrder, saveOrder, newReference } from "@/lib/orderInput";
import { initializeTransaction, paystackConfigured } from "@/lib/paystack";
import { dbConfigured } from "@/lib/supabase";
import { adminDb } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(req) {
  if (!paystackConfigured() || !dbConfigured()) {
    return NextResponse.json({ error: "Online payment is not set up yet. Please order via WhatsApp." }, { status: 503 });
  }
  const body = await req.json().catch(() => ({}));
  const o = await prepareOrder(body, { method: "paystack" });
  if (o.error) return NextResponse.json({ error: o.error }, { status: 400 });

  const reference = newReference();
  const saved = await saveOrder(o, { reference, method: "paystack" });
  if (!saved.saved) return NextResponse.json({ error: "We could not save your order. Please try again." }, { status: 500 });

  const site = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/$/, "");
  const res = await initializeTransaction({
    email: o.customer.email,
    amountNaira: o.total,
    reference,
    callbackUrl: `${site}/checkout/success`,
    metadata: { order_reference: reference, customer_name: o.customer.name },
  });
  if (!res.status || !res.data?.authorization_url) {
    await adminDb().from("orders").update({ payment_status: "failed", payment_note: "Initialize failed" }).eq("reference", reference);
    return NextResponse.json({ error: "Could not start payment. Please try again or order via WhatsApp." }, { status: 502 });
  }
  return NextResponse.json({ reference, authorizationUrl: res.data.authorization_url });
}
