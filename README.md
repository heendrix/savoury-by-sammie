# Savoury by Sammie: food ordering website

Next.js 14, Tailwind, Supabase (database, storage, admin login). Customers order through WhatsApp. Paystack code is included but **suspended** (see the Paystack section). Deploys to Vercel.

## What works without any setup
Run `npm install && npm run dev`. Without Supabase the site runs in preview mode with the built-in menu:
browsing, both carousels, extras and standalone sides, cart, checkout and WhatsApp ordering all work.
Orders are not saved, and the admin area shows a "not connected" notice.

## 1. Supabase (database, photos, admin login)
1. Create a project at supabase.com.
2. SQL Editor > New query > paste `supabase/schema.sql` > Run. This creates the tables, locks them down, creates the `product-images` photo bucket and loads the menu.
3. Authentication > Users > Add user. Use the owner's email and a strong password. Tick "Auto confirm user".
4. Project Settings > API: copy the Project URL, the anon key and the service_role key.

## 2. Environment variables
Copy `.env.example` to `.env.local` and fill it in. On Vercel add the same values under Project > Settings > Environment Variables.
- `ADMIN_EMAILS` must contain the email from step 1.3. Only listed emails can enter `/admin`.
- `SUPABASE_SERVICE_ROLE_KEY` and `PAYSTACK_SECRET_KEY` are server only. Never put them in a `NEXT_PUBLIC_` variable.
- `NEXT_PUBLIC_SITE_URL` is the live address, for example `https://savourybysammie.com`.

## 3. Paystack (suspended)
Online payment is off. The checkout shows only "Order via WhatsApp" and the payment endpoints refuse requests. To switch it on later, set `PAYSTACK_ENABLED=true` and `PAYSTACK_SECRET_KEY`, add the Settings toggle back if wanted, then follow the steps below.

1. Create a Paystack business account and copy the **test** secret key (`sk_test_...`) into `PAYSTACK_SECRET_KEY`.
2. Paystack Dashboard > Settings > API Keys & Webhooks: set the webhook URL to `https://YOUR-SITE/api/paystack/webhook`.
3. Test with Paystack's test cards (see Paystack docs). An order should turn "paid" in `/admin` and the customer should land on the "Payment received" page.
4. Only after a successful test, replace the key with the live `sk_live_...` key.

How it stays safe: the browser never sees the secret key. The server recalculates every price from the database, stores the order, starts the payment for that exact amount, and marks the order paid only after Paystack confirms the amount and currency match (checked on the return page and again from the webhook).

## 4. Deploy to Vercel
1. Push this folder to a GitHub repository.
2. vercel.com > Add New > Project > import the repository. Framework: Next.js (auto-detected).
3. Add the environment variables, then Deploy.
4. Add the custom domain, update `NEXT_PUBLIC_SITE_URL`, and redeploy.

## 5. Running the business
Sign in at `/admin`.
- **Orders**: see customers, items, extras, fulfilment and payment status. Change the status as the order moves along. The session lasts about an hour, then you sign in again.
- **Products**: add, edit, delete, upload photos (up to 4 MB), mark featured, best seller or unavailable. A product with sizes (like Grilled Turkey) uses the lowest size as its "From" price.
- **Settings**: WhatsApp number, TikTok link, business text, delivery fee, delivery time and pickup instructions.

Extras: any item in the "Additional sides" category appears as an optional extra on main meals that have "Customers can add extras" ticked, and is also sold on its own.

## Delivery fee
No fee is invented. Until the owner enters one in Settings, delivery orders show "To be confirmed" and are sent via WhatsApp. 

## Still needed before launch
- Supabase project and the admin email and password
- A delivery fee (or confirm it stays "agreed on WhatsApp")
- TikTok profile link
- Pickup address and opening hours (optional, shown at checkout)
- Photos: Jollof Rice with Turkey and the three sides currently use crops of the supplied photos. Replace them with dedicated shots in Admin > Products.
- Confirm which items are best sellers (currently Jollof with Chicken, Grilled Turkey, Chicken and Chips)
- Domain name

## Not yet tested against live services
The Supabase queries (saving orders, admin login, photo uploads) have not been run against a real project. Create the project, then place a test order and check it appears in `/admin`. The suspended Paystack code has not been run against a real account either.
