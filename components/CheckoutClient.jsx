"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartProvider";
import { CartLine } from "./CartDrawer";
import { money } from "@/lib/format";
import { deliveryFeeFor } from "@/lib/pricing";
import { WhatsAppIcon } from "./Icons";

export default function CheckoutClient() {
  const { lines, cartItems, subtotal, settings, setQty, remove, clear, ready } = useCart();
  const [fulfilment, setFulfilment] = useState("delivery");
  const [f, setF] = useState({ name: "", phone: "", email: "", address: "", notes: "" });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(null);
  const set = (k) => (e) => setF((c) => ({ ...c, [k]: e.target.value }));

  const { fee, known } = deliveryFeeFor(fulfilment, settings);
  const total = subtotal + fee;
  const onlineOn = settings.paystack_enabled === "true";
  const onlineBlocked = fulfilment === "delivery" && !known;

  const payload = () => ({ items: cartItems, fulfilment, customer: f });

  async function whatsapp() {
    setError(""); setBusy("wa");
    const popup = window.open("", "_blank"); // opened in the click so phones do not block it
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      if (popup) popup.location.href = data.whatsappUrl; else window.location.href = data.whatsappUrl;
      setSent({ url: data.whatsappUrl, reference: data.reference });
      clear();
    } catch (e) {
      if (popup) popup.close();
      setError(e.message);
    } finally { setBusy(""); }
  }

  async function pay() {
    setError(""); setBusy("pay");
    try {
      const res = await fetch("/api/paystack/initialize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      window.location.href = data.authorizationUrl;
    } catch (e) { setError(e.message); setBusy(""); }
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-5xl text-magenta">Almost done</h1>
        <p className="mt-4 text-muted">Your order message is ready in WhatsApp. Press Send to place the order. Order reference: <strong>{sent.reference}</strong></p>
        <a href={sent.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6"><WhatsAppIcon /> Open WhatsApp again</a>
        <p className="mt-6"><Link href="/menu" className="text-sm font-medium text-magenta underline">Back to the menu</Link></p>
      </div>
    );
  }

  if (ready && lines.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-serif text-5xl text-magenta">Your cart is empty</h1>
        <p className="mt-3 text-muted">Add something delicious first.</p>
        <Link href="/menu" className="btn btn-primary mt-6">Browse the menu</Link>
      </div>
    );
  }

  const valid = f.name.trim() && f.phone.trim() && (fulfilment === "pickup" || f.address.trim());

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_420px]">
      <div>
        <h1 className="font-serif text-5xl font-semibold text-magenta">Checkout</h1>

        <fieldset className="mt-8">
          <legend className="label">How would you like to get your order?</legend>
          <div className="grid grid-cols-2 gap-3">
            {[["delivery", "Delivery"], ["pickup", "Pickup"]].map(([v, l]) => (
              <label key={v} className={`flex min-h-[52px] cursor-pointer items-center justify-center rounded-xl border font-medium ${fulfilment === v ? "border-magenta bg-blush text-magenta" : "border-line"}`}>
                <input type="radio" name="fulfilment" value={v} checked={fulfilment === v} onChange={() => setFulfilment(v)} className="sr-only" />{l}
              </label>
            ))}
          </div>
          {fulfilment === "pickup" && settings.pickup_info && <p className="mt-2 text-sm text-muted">{settings.pickup_info}</p>}
        </fieldset>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="name">Full name</label><input id="name" className="input" autoComplete="name" value={f.name} onChange={set("name")} /></div>
          <div><label className="label" htmlFor="phone">Phone number</label><input id="phone" className="input" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="email">Email {onlineOn ? "(needed for online payment)" : "(optional)"}</label><input id="email" className="input" type="email" autoComplete="email" value={f.email} onChange={set("email")} /></div>
          {fulfilment === "delivery" && <div className="sm:col-span-2"><label className="label" htmlFor="address">Delivery address</label><textarea id="address" rows={3} className="input" autoComplete="street-address" value={f.address} onChange={set("address")} /></div>}
          <div className="sm:col-span-2"><label className="label" htmlFor="notes">Order instructions (optional)</label><textarea id="notes" rows={2} className="input" value={f.notes} onChange={set("notes")} placeholder="For example: no pepper, call when you arrive" /></div>
        </div>
      </div>

      <aside className="h-fit rounded-3xl border border-line bg-blush/50 p-5 lg:sticky lg:top-28">
        <h2 className="font-serif text-3xl text-magenta">Order summary</h2>
        <ul className="divide-y divide-line">
          {lines.map((l) => <CartLine key={l.key} l={l} setQty={setQty} remove={remove} />)}
        </ul>
        <dl className="mt-3 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
          {fulfilment === "delivery" && <div className="flex justify-between"><dt>Delivery fee</dt><dd>{known ? money(fee) : "To be confirmed"}</dd></div>}
          <div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd>{money(total)}{fulfilment === "delivery" && !known ? " + delivery" : ""}</dd></div>
        </dl>
        {fulfilment === "delivery" && !known && <p className="mt-2 text-xs text-muted">We will confirm the delivery fee with you on WhatsApp.{onlineOn ? " Online payment for delivery opens once the fee is set." : ""}</p>}

        {error && <p role="alert" className="mt-4 rounded-xl bg-white p-3 text-sm text-red-700">{error}</p>}

        <div className="mt-5 space-y-3">
          <button onClick={whatsapp} disabled={!valid || !!busy} className="btn btn-primary w-full disabled:opacity-50"><WhatsAppIcon /> {busy === "wa" ? "Preparing..." : "Order via WhatsApp"}</button>
          {onlineOn && <button onClick={pay} disabled={!valid || !!busy || onlineBlocked} className="btn btn-ghost w-full disabled:opacity-50">{busy === "pay" ? "Redirecting..." : `Pay online ${money(total)}`}</button>}
          {!valid && <p className="text-center text-xs text-muted">Enter your name, phone{fulfilment === "delivery" ? " and address" : ""} to continue.</p>}
        </div>
      </aside>
    </div>
  );
}
