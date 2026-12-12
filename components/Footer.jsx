import Link from "next/link";
import { WhatsAppIcon, TikTokIcon } from "./Icons";

export default function Footer({ settings }) {
  const wa = `https://wa.me/${settings.whatsapp_number}`;
  return (
    <footer className="bg-magenta text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <img src="/logo-white.png" alt="Savoury by Sammie" className="h-28 w-auto" />
          <p className="mt-4 max-w-xs text-sm text-white/80">{settings.tagline}</p>
        </div>
        <div>
          <h2 className="font-serif text-2xl">Explore</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li><Link href="/menu" className="text-white/85 hover:text-white">Our Menu</Link></li>
            <li><Link href="/#story" className="text-white/85 hover:text-white">Our Story</Link></li>
            <li><Link href="/#contact" className="text-white/85 hover:text-white">Contact</Link></li>
            <li><Link href="/checkout" className="text-white/85 hover:text-white">Checkout</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-2xl">Order and follow</h2>
          <div className="mt-4 flex gap-3">
            <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><WhatsAppIcon /></a>
            {settings.tiktok_url && <a href={settings.tiktok_url} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><TikTokIcon /></a>}
          </div>
          <p className="mt-4 text-sm text-white/85">@savourybysammie</p>
          <p className="mt-1 text-sm text-white/85">WhatsApp: 0{settings.whatsapp_number.replace(/^234/, "")}</p>
        </div>
      </div>
      <div className="border-t border-white/15 py-5 text-center text-xs text-white/70">
        &copy; {new Date().getFullYear()} Savoury by Sammie. All rights reserved.
      </div>
    </footer>
  );
}
