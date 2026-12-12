"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartProvider";
import { CartIcon, MenuIcon, CloseIcon } from "./Icons";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Our Menu" },
  { href: "/#story", label: "Our Story" },
  { href: "/#contact", label: "Contact" },
];

export default function Header() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" aria-label="Savoury by Sammie home" className="shrink-0">
          <img src="/logo.jpg" alt="Savoury by Sammie" className="h-16 w-auto" />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-10">
            {LINKS.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="text-sm font-medium text-ink transition-colors hover:text-magenta">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={() => setOpen(true)} className="relative flex h-11 w-11 items-center justify-center rounded-full text-magenta hover:bg-blush" aria-label={`Open cart, ${count} items`}>
            <CartIcon />
            {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-magenta px-1 text-[11px] font-semibold text-white">{count}</span>}
          </button>
          <button onClick={() => setMenu((m) => !m)} className="flex h-11 w-11 items-center justify-center rounded-full text-magenta hover:bg-blush md:hidden" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu}>
            {menu ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {menu && (
        <nav aria-label="Mobile" className="border-t border-line bg-white md:hidden">
          <ul className="mx-auto flex max-w-7xl flex-col px-4 py-2">
            {LINKS.map((l) => (
              <li key={l.label}>
                <Link href={l.href} onClick={() => setMenu(false)} className="block border-b border-line/60 py-4 text-base font-medium text-ink last:border-0">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
