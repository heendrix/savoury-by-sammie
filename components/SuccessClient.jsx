"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { money } from "@/lib/format";

export default function SuccessClient({ reference }) {
  const { clear } = useCart();
  const [state, setState] = useState("checking");
  const [total, setTotal] = useState(null);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (!reference) { setState("error"); return; }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/paystack/verify?reference=${encodeURIComponent(reference)}`, { cache: "no-store" });
        const d = await res.json();
        if (cancelled) return;
        if (d.state === "paid") { setTotal(d.total); setState("paid"); clear(); }
        else if (d.state === "pending") setState("pending");
        else if (d.state === "failed" || d.state === "mismatch") setState("failed");
        else setState("error");
      } catch { if (!cancelled) setState("error"); }
    })();
    return () => { cancelled = true; };
  }, [reference, tries, clear]);

  const box = "mx-auto max-w-xl px-4 py-24 text-center";
  if (state === "checking") return <div className={box}><h1 className="font-serif text-4xl text-magenta">Confirming your payment...</h1><p className="mt-3 text-muted">Please do not close this page.</p></div>;
  if (state === "paid") return (
    <div className={box}>
      <h1 className="font-serif text-5xl text-magenta">Payment received</h1>
      <p className="mt-4 text-muted">Thank you! We have your order{total ? ` (${money(total)})` : ""} and will start preparing it. Reference: <strong>{reference}</strong></p>
      <Link href="/menu" className="btn btn-primary mt-6">Back to the menu</Link>
    </div>
  );
  if (state === "pending") return (
    <div className={box}>
      <h1 className="font-serif text-4xl text-magenta">Payment still processing</h1>
      <p className="mt-3 text-muted">We have not received confirmation yet. This can take a moment.</p>
      <button onClick={() => { setState("checking"); setTries((t) => t + 1); }} className="btn btn-primary mt-6">Check again</button>
    </div>
  );
  return (
    <div className={box}>
      <h1 className="font-serif text-4xl text-magenta">{state === "failed" ? "Payment was not completed" : "We could not confirm your payment"}</h1>
      <p className="mt-3 text-muted">{state === "failed" ? "You have not been charged for this order. Your cart is still saved, so you can try again." : "If money left your account, message us on WhatsApp with your reference and we will sort it out."}{reference ? ` Reference: ${reference}` : ""}</p>
      <Link href="/checkout" className="btn btn-primary mt-6">Back to checkout</Link>
    </div>
  );
}
