"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "./Icons";

const SLIDES = [
  { title: "Good food. Beautifully made.", text: "Jollof rice, grills and sides, cooked fresh and delivered to your door or ready for pickup.", image: "/images/hero-1.jpg", alt: "Jollof rice with a grilled chicken piece in a red container", theme: "light" },
  { title: "Flavour in every bite.", text: "Smoky grilled chicken and turkey with fried yam and pepper sauce on the side.", image: "/images/hero-2.jpg", alt: "Grilled chicken with fried yam and pepper sauce", theme: "dark" },
  { title: "Made fresh. Made with love.", text: "Chicken and chips, plantain and more. Build your order here and send it to us on WhatsApp.", image: "/images/hero-3.jpg", alt: "Grilled chicken legs with fries and sauce", theme: "light" },
];

export default function HeroCarousel({ whatsappUrl }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef(null);
  const n = SLIDES.length;
  const go = useCallback((k) => setI((k + n) % n), [n]);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((c) => (c + 1) % n), 6000);
    return () => clearInterval(t);
  }, [paused, n]);

  const onStart = (e) => { touch.current = e.touches[0].clientX; };
  const onEnd = (e) => {
    if (touch.current === null) return;
    const dx = e.changedTouches[0].clientX - touch.current;
    if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
    touch.current = null;
  };

  return (
    <section aria-roledescription="carousel" aria-label="Featured" className="relative overflow-hidden" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} onTouchStart={onStart} onTouchEnd={onEnd}>
      <div className="relative h-[760px] sm:h-[700px] md:h-[620px]">
        {SLIDES.map((s, k) => {
          const dark = s.theme === "dark";
          return (
            <div key={s.title} aria-hidden={k !== i} role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${n}`}
              className={`absolute inset-0 transition-opacity duration-700 ${k === i ? "opacity-100" : "pointer-events-none opacity-0"} ${dark ? "bg-magenta text-white" : "bg-blush text-ink"}`}>
              <div className="mx-auto grid h-full max-w-7xl items-center gap-4 px-6 pb-16 pt-8 md:grid-cols-2 md:gap-10 md:px-14 md:pb-10">
                <div className="flex justify-center md:order-2">
                  <div className="relative">
                    <div className={`absolute -inset-3 rounded-full border-2 ${dark ? "border-white/60" : "border-magenta/60"}`} />
                    <img src={s.image} alt={s.alt} className="relative h-[250px] w-[250px] rounded-full object-cover sm:h-[320px] sm:w-[320px] md:h-[440px] md:w-[440px]" />
                  </div>
                </div>
                <div className="text-center md:order-1 md:text-left">
                  <h2 className={`font-serif text-5xl font-semibold leading-[1.02] sm:text-6xl md:text-7xl ${dark ? "text-white" : "text-magenta"}`}>{s.title}</h2>
                  <p className={`mx-auto mt-5 max-w-md text-base leading-relaxed md:mx-0 ${dark ? "text-white/90" : "text-muted"}`}>{s.text}</p>
                  <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
                    <Link href="/menu" className={`btn ${dark ? "btn-light" : "btn-primary"}`} tabIndex={k === i ? 0 : -1}>Order now</Link>
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={`btn ${dark ? "border border-white text-white hover:bg-white/10" : "btn-ghost"}`} tabIndex={k === i ? 0 : -1}>Order via WhatsApp</a>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <button onClick={() => go(i - 1)} aria-label="Previous slide" className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-magenta shadow hover:bg-white md:flex"><ChevronLeft /></button>
      <button onClick={() => go(i + 1)} aria-label="Next slide" className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-magenta shadow hover:bg-white md:flex"><ChevronRight /></button>

      <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-1">
        {SLIDES.map((s, k) => (
          <button key={s.title} onClick={() => go(k)} aria-label={`Go to slide ${k + 1}`} aria-current={k === i} className="flex h-8 w-8 items-center justify-center">
            <span className={`block h-2.5 rounded-full transition-all ${k === i ? "w-7 bg-pink" : "w-2.5 bg-pink/40"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
