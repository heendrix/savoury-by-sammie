"use client";
import { useRef } from "react";
import ProductCard from "./ProductCard";
import { ChevronLeft, ChevronRight } from "./Icons";

export default function FoodCarousel({ products }) {
  const ref = useRef(null);
  const scroll = (dir) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * Math.max(280, el.clientWidth * 0.8), behavior: "smooth" });
  };
  return (
    <div className="relative">
      <div ref={ref} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-2 sm:-mx-6 sm:px-6" role="region" aria-label="Featured meals">
        {products.map((p) => (
          <div key={p.id} className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[30%] xl:w-[23.5%]">
            <ProductCard product={p} className="h-full" />
          </div>
        ))}
      </div>
      <button onClick={() => scroll(-1)} aria-label="Previous meals" className="absolute -left-5 top-[28%] hidden h-12 w-12 items-center justify-center rounded-full bg-white text-magenta shadow-lg hover:bg-blush md:flex"><ChevronLeft /></button>
      <button onClick={() => scroll(1)} aria-label="Next meals" className="absolute -right-5 top-[28%] hidden h-12 w-12 items-center justify-center rounded-full bg-white text-magenta shadow-lg hover:bg-blush md:flex"><ChevronRight /></button>
    </div>
  );
}
