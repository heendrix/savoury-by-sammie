import { getProducts, getSettings } from "./data";
import { priceCart, deliveryFeeFor } from "./pricing";
import { adminDb } from "./supabase";

export function newReference() {
  const t = Date.now().toString(36).toUpperCase();
  const r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SBS-${t}-${r}`;
}

// Validates the customer's input and prices the order on the server.
export async function prepareOrder(body, { method }) {
  const fulfilment = body.fulfilment === "pickup" ? "pickup" : "delivery";
  const c = body.customer || {};
  const customer = {
    name: String(c.name || "").trim().slice(0, 120),
    phone: String(c.phone || "").trim().slice(0, 30),
    email: String(c.email || "").trim().slice(0, 160),
    address: String(c.address || "").trim().slice(0, 400),
    notes: String(c.notes || "").trim().slice(0, 500),
  };
  if (!customer.name) return { error: "Please enter your full name." };
  if (customer.phone.replace(/\D/g, "").length < 7) return { error: "Please enter a valid phone number." };
  if (fulfilment === "delivery" && !customer.address) return { error: "Please enter your delivery address." };
  if (method === "paystack" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(customer.email)) return { error: "Please enter a valid email for your payment receipt." };

  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  const priced = priceCart(body.items, products);
  if (priced.error) return { error: priced.error };

  const { fee, known } = deliveryFeeFor(fulfilment, settings);
  if (method === "paystack" && !known) return { error: "Online payment for delivery is not available yet. Please order via WhatsApp or choose pickup." };
  if (method === "paystack" && settings.paystack_enabled !== "true") return { error: "Online payment is currently switched off. Please order via WhatsApp." };

  return {
    fulfilment, customer, settings,
    lines: priced.lines, subtotal: priced.subtotal,
    deliveryFee: fee, deliveryKnown: known, total: priced.subtotal + fee,
  };
}

export async function saveOrder(o, { reference, method }) {
  const db = adminDb();
  if (!db) return { saved: false };
  const { error } = await db.from("orders").insert({
    reference,
    customer_name: o.customer.name,
    phone: o.customer.phone,
    email: o.customer.email || null,
    address: o.fulfilment === "delivery" ? o.customer.address : null,
    notes: o.customer.notes || null,
    fulfilment: o.fulfilment,
    items: o.lines,
    subtotal: o.subtotal,
    delivery_fee: o.deliveryFee,
    total: o.total,
    payment_method: method,
    payment_status: "unpaid",
    status: "pending",
  });
  if (error) return { saved: false, error: error.message };
  return { saved: true };
}
