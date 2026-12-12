import MenuBrowser from "@/components/MenuBrowser";

export const metadata = { title: "Our Menu | Savoury by Sammie" };

export default function MenuPage({ searchParams }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="font-serif text-5xl font-semibold text-magenta sm:text-6xl">Our menu</h1>
      <p className="mt-3 max-w-xl text-muted">Prices are in Nigerian naira. Add plantain, fries or fried yam to any main meal, or order them on their own.</p>
      <div className="mt-8"><MenuBrowser initial={searchParams?.cat || "all"} /></div>
    </div>
  );
}
