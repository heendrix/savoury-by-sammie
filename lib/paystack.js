import crypto from "crypto";
import { adminDb } from "./supabase";

const BASE = "https://api.paystack.co";

// Online payment is suspended. It only turns on if PAYSTACK_ENABLED=true AND a secret key is set.
export const paystackConfigured = () => process.env.PAYSTACK_ENABLED === "true" && Boolean(process.env.PAYSTACK_SECRET_KEY);

async function ps(path, opts = {}) {
  const res = await fetch(BASE + path, {
    ...opts,
    headers: {
      Authorization: "Bearer " + process.env.PAYSTACK_SECRET_KEY,
      "Content-Type": "application/json",
      ...(opts.headers || {}),
    },
    cache: "no-store",
  });
  return res.json();
}

export function initializeTransaction({ email, amountNaira, reference, callbackUrl, metadata }) {
  return ps("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email,
      amount: Math.round(amountNaira * 100), // Paystack uses kobo
      currency: "NGN",
      reference,
      callback_url: callbackUrl,
      metadata,
    }),
  });
}

export const verifyTransaction = (reference) => ps("/transaction/verify/" + encodeURIComponent(reference));

export function validSignature(rawBody, signature) {
  if (!signature || !process.env.PAYSTACK_SECRET_KEY) return false;
  const hash = crypto.createHmac("sha512", process.env.PAYSTACK_SECRET_KEY).update(rawBody).digest("hex");
  const a = Buffer.from(hash);
  const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Marks an order paid only if Paystack says success AND the amount and currency match our stored order.
export async function settleOrder(reference, tx) {
  const db = adminDb();
  const { data: order } = await db.from("orders").select("*").eq("reference", reference).maybeSingle();
  if (!order) return { ok: false, state: "not_found" };
  if (order.payment_status === "paid") return { ok: true, state: "paid", order };

  if (tx.status === "success") {
    const amountOk = Number(tx.amount) === Math.round(order.total * 100) && tx.currency === "NGN";
    if (!amountOk) {
      await db.from("orders").update({ payment_status: "failed", payment_note: "Amount mismatch" }).eq("reference", reference);
      return { ok: false, state: "mismatch" };
    }
    const { data } = await db
      .from("orders")
      .update({ payment_status: "paid", status: order.status === "pending" ? "confirmed" : order.status, paid_at: new Date().toISOString() })
      .eq("reference", reference)
      .select()
      .single();
    return { ok: true, state: "paid", order: data };
  }
  if (["failed", "abandoned", "reversed"].includes(tx.status)) {
    await db.from("orders").update({ payment_status: "failed" }).eq("reference", reference);
    return { ok: false, state: "failed" };
  }
  return { ok: false, state: "pending" };
}
