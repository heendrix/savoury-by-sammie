import { money } from "./format";

export function buildWhatsAppMessage({ reference, lines, subtotal, deliveryFee, deliveryKnown, total, fulfilment, customer }) {
  const out = [];
  out.push("Hello Savoury by Sammie, I would like to place an order.");
  out.push("Order ref: " + reference);
  out.push("");
  lines.forEach((l, i) => {
    out.push(`${i + 1}. ${l.qty} x ${l.name}${l.size ? " (" + l.size + ")" : ""} - ${money(l.lineTotal)}`);
    out.push(`   Price each: ${money(l.unitPrice - l.extras.reduce((s, e) => s + e.price, 0))}`);
    l.extras.forEach((e) => out.push(`   + ${e.name}: ${money(e.price)}`));
  });
  out.push("");
  out.push("Subtotal: " + money(subtotal));
  if (fulfilment === "delivery") {
    out.push("Delivery fee: " + (deliveryKnown ? money(deliveryFee) : "To be confirmed"));
  }
  out.push("Total: " + money(total) + (fulfilment === "delivery" && !deliveryKnown ? " (plus delivery fee)" : ""));
  out.push("");
  out.push("Name: " + customer.name);
  out.push("Phone: " + customer.phone);
  out.push("Order type: " + (fulfilment === "delivery" ? "Delivery" : "Pickup"));
  if (fulfilment === "delivery") out.push("Address: " + customer.address);
  if (customer.notes) out.push("Notes: " + customer.notes);
  out.push("");
  out.push("Please confirm my order. Thank you!");
  return out.join("\n");
}
