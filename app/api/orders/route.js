import { NextResponse } from "next/server";
import { prepareOrder, saveOrder, newReference } from "@/lib/orderInput";
import { buildWhatsAppMessage } from "@/lib/whatsapp";
import { digitsOnly } from "@/lib/data";

export const dynamic = "force-dynamic";

// WhatsApp orders: price on the server, save the order (when the database is connected), return the message.
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const o = await prepareOrder(body, { method: "whatsapp" });
  if (o.error) return NextResponse.json({ error: o.error }, { status: 400 });

  const reference = newReference();
  const saved = await saveOrder(o, { reference, method: "whatsapp" });
  const message = buildWhatsAppMessage({ reference, ...o });
  const number = digitsOnly(o.settings.whatsapp_number);
  return NextResponse.json({
    reference,
    saved: saved.saved,
    total: o.total,
    whatsappUrl: `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
  });
}
