import { NextResponse } from "next/server";
import { validSignature, settleOrder, verifyTransaction, paystackConfigured } from "@/lib/paystack";
import { dbConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// Set this URL in Paystack Dashboard > Settings > API Keys & Webhooks:  https://YOUR-SITE/api/paystack/webhook
export async function POST(req) {
  const raw = await req.text();
  if (!paystackConfigured() || !dbConfigured() || !validSignature(raw, req.headers.get("x-paystack-signature"))) {
    return new NextResponse("invalid", { status: 401 });
  }
  const event = JSON.parse(raw);
  if (event.event === "charge.success" && event.data?.reference) {
    // Re-verify with Paystack rather than trusting the payload alone.
    const res = await verifyTransaction(event.data.reference);
    if (res.status && res.data) await settleOrder(event.data.reference, res.data);
  }
  return NextResponse.json({ received: true });
}
