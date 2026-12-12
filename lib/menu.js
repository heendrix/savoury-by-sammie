// // Categories are fixed in code. Products reference them by slug.
export const CATEGORIES = [
  { slug: "rice", name: "Rice dishes", blurb: "Jollof rice, served your way." },
  { slug: "grills", name: "Grills and barbecue", blurb: "Turkey and chicken, grilled." },
  { slug: "special", name: "Special meals", blurb: "Chicken and chips." },
  { slug: "sides", name: "Additional sides", blurb: "Plantain, fries and fried yam." },
  { slug: "fries", name: "Loaded fries", blurb: "Loaded fries, made to order." },
  { slug: "addons", name: "Add-ons and sauces", blurb: "Extras for your loaded fries." },
  { slug: "wings", name: "Chicken wings", blurb: "Plain, crispy or sauced. 1 portion is 4 pieces." },
  { slug: "rice-combos", name: "Rice combos", blurb: "Rice with your choice of protein, packaged to go." },
  { slug: "proteins", name: "Proteins", blurb: "Add a protein on its own." },
  { slug: "yam", name: "Yam meals", blurb: "Yam with pepper or grilled chicken or turkey." },
  { slug: "pasta", name: "Pasta and noodles", blurb: "Singapore noodles and penne pasta." },
];
export const SIDES_CATEGORY = "sides";

// Used when Supabase is not configured yet, and as the seed in supabase/schema.sql.
// Prices are in naira. Do not change without the business owner's approval.
const RAW_PRODUCTS = [
  { id: "jollof-chicken", name: "Jollof Rice with Chicken", category: "rice", price: 4000, description: "Our jollof rice served with chicken.", featured: true, best_seller: true, allow_extras: true, sizes: [], sort_order: 1 },
  { id: "jollof-turkey", name: "Jollof Rice with Turkey", category: "rice", price: 5500, description: "Our jollof rice served with turkey.", featured: true, best_seller: false, allow_extras: true, sizes: [], sort_order: 2 },
  { id: "grilled-turkey", name: "Grilled Turkey", category: "grills", price: 3000, description: "Grilled turkey. Choose Big or Small.", featured: true, best_seller: true, allow_extras: true, sizes: [{ name: "Big", price: 4000 }, { name: "Small", price: 3000 }], sort_order: 3 },
  { id: "grilled-chicken", name: "Grilled Chicken", category: "grills", price: 3000, description: "Grilled chicken, fresh off the grill.", featured: true, best_seller: false, allow_extras: true, sizes: [], sort_order: 4 },
  { id: "chicken-chips", name: "Chicken and Chips", category: "special", price: 4500, description: "Chicken served with chips.", featured: true, best_seller: true, allow_extras: true, sizes: [], sort_order: 5 },
  { id: "plantain", name: "Plantain", category: "sides", price: 500, description: "Fried plantain. Order alone or add to a meal.", featured: false, best_seller: false, allow_extras: false, sizes: [], sort_order: 6 },
  { id: "fries", name: "Fries", category: "sides", price: 1000, description: "Fries. Order alone or add to a meal.", featured: false, best_seller: false, allow_extras: false, sizes: [], sort_order: 7 },
  { id: "fried-yam", name: "Fried Yam", category: "sides", price: 1000, description: "Fried yam. Order alone or add to a meal.", featured: false, best_seller: false, allow_extras: false, sizes: [], sort_order: 8 },
];

const IMAGES = {
  "jollof-chicken": "/images/jollof-chicken.jpg",
  "jollof-turkey": "/images/jollof-turkey.jpg",
  "grilled-turkey": "/images/grilled-turkey.jpg",
  "grilled-chicken": "/images/grilled-chicken.jpg",
  "chicken-chips": "/images/chicken-chips.jpg",
  plantain: "/images/plantain.jpg",
  fries: "/images/fries.jpg",
  "fried-yam": "/images/fried-yam.jpg",
};
export const SEED_PRODUCTS = RAW_PRODUCTS.map((p) => ({ ...p, image_url: IMAGES[p.id] || "" }));

export const DEFAULT_SETTINGS = {
  business_name: "Savoury by Sammie",
  tagline: "Good food, made with love.",
  whatsapp_number: process.env.DEFAULT_WHATSAPP_NUMBER || "2347066747934",
  tiktok_url: process.env.DEFAULT_TIKTOK_URL || "",
  business_info: "Fresh meals prepared to order. Delivery and pickup available.",
  pickup_info: "",
  // Empty means "not set yet". Online payment for delivery stays off until the owner sets a fee.
  delivery_fee: "",
  delivery_window: "30 minutes to 1 hour",
  paystack_enabled: "false",
};
