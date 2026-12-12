import Link from "next/link";
import { getProducts, getSettings } from "@/lib/data";
import { CATEGORIES } from "@/lib/menu";
import HeroCarousel from "@/components/HeroCarousel";
import FoodCarousel from "@/components/FoodCarousel";
import ProductCard from "@/components/ProductCard";
import { WhatsAppIcon, TikTokIcon } from "@/components/Icons";

export default async function Home() {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  const wa = `https://wa.me/${settings.whatsapp_number}`;
  const featured = products.filter((p) => p.featured);
  const best = products.filter((p) => p.best_seller);
  const firstImage = (slug) => products.find((p) => p.category === slug && p.image_url)?.image_url;

  return (
    <>
      <HeroCarousel whatsappUrl={wa} />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-4xl font-semibold text-magenta sm:text-5xl">Featured meals</h2>
            <p className="mt-2 text-muted">Swipe or use the arrows to see more.</p>
          </div>
          <Link href="/menu" className="btn btn-ghost hidden sm:inline-flex">View full menu</Link>
        </div>
        {featured.length ? <FoodCarousel products={featured} /> : <p className="text-muted">Our menu is being updated. Please check back soon.</p>}
      </section>

      <section className="bg-blush py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="font-serif text-4xl font-semibold text-magenta sm:text-5xl">Our food categories</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {CATEGORIES.map((c) => (
              <Link key={c.slug} href={`/menu?cat=${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-magenta">
                {firstImage(c.slug) && <img src={firstImage(c.slug)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                <div className="absolute inset-0 bg-gradient-to-t from-magenta/90 via-magenta/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                  <h3 className="font-serif text-2xl leading-tight sm:text-3xl">{c.name}</h3>
                  <p className="mt-1 hidden text-sm text-white/85 sm:block">{c.blurb}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {best.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 className="font-serif text-4xl font-semibold text-magenta sm:text-5xl">Best sellers</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {best.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      <section id="story" className="scroll-mt-24 bg-blush py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2">
          <img src="/images/jollof-turkey.jpg" alt="Jollof rice with grilled turkey and plantain" loading="lazy" className="aspect-[4/3] w-full rounded-[2rem] object-cover" />
          <div>
            <h2 className="font-serif text-4xl font-semibold text-magenta sm:text-5xl">Our story</h2>
            <p className="mt-5 leading-relaxed text-ink/85">{settings.business_info}</p>
            <p className="mt-4 leading-relaxed text-ink/85">Savoury by Sammie is a home-grown food business built on one idea: {settings.tagline.toLowerCase()} Every order is prepared with care, whether it is a single plate or a full table.</p>
            <Link href="/menu" className="btn btn-primary mt-7">See what is cooking</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="font-serif text-4xl font-semibold text-magenta sm:text-5xl">Why order from us</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Made fresh", "Meals are prepared when you order, not sitting on a shelf."],
            ["Delivery or pickup", `Delivery usually takes ${settings.delivery_window}. Prefer to collect? Choose pickup.`],
            ["Order on WhatsApp", "Build your order here and send it to us on WhatsApp with one tap."],
            ["Build your plate", "Add plantain, fries or fried yam to any main meal, or order them on their own."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-3xl border border-line p-6">
              <h3 className="font-serif text-2xl text-magenta">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 bg-magenta py-16 text-white">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="font-serif text-4xl font-semibold sm:text-5xl">Hungry? Talk to us.</h2>
          <p className="mt-4 text-white/90">Message us on WhatsApp for orders, questions or special requests.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-light"><WhatsAppIcon /> Chat on WhatsApp</a>
            {settings.tiktok_url && <a href={settings.tiktok_url} target="_blank" rel="noopener noreferrer" className="btn border border-white text-white hover:bg-white/10"><TikTokIcon /> Follow on TikTok</a>}
          </div>
          <p className="mt-6 text-sm text-white/85">@savourybysammie &nbsp;|&nbsp; 0{settings.whatsapp_number.replace(/^234/, "")}</p>
        </div>
      </section>
    </>
  );
}
