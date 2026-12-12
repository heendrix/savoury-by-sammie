-- Savoury by Sammie database. Paste into Supabase > SQL Editor > New query > Run.

create table if not exists products (
  id text primary key,
  name text not null,
  description text default '',
  category text not null check (category in ('rice','grills','special','sides')),
  price integer not null check (price >= 0),          -- naira
  image_url text default '',
  featured boolean default false,
  best_seller boolean default false,
  available boolean default true,
  allow_extras boolean default false,
  sizes jsonb default '[]'::jsonb,                     -- e.g. [{"name":"Big","price":4000}]
  sort_order integer default 0,
  created_at timestamptz default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  customer_name text not null,
  phone text not null,
  email text,
  address text,
  notes text,
  fulfilment text not null check (fulfilment in ('delivery','pickup')),
  items jsonb not null,
  subtotal integer not null,
  delivery_fee integer not null default 0,
  total integer not null,
  payment_method text not null check (payment_method in ('paystack','whatsapp')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','paid','failed')),
  payment_note text,
  paid_at timestamptz,
  status text not null default 'pending' check (status in ('pending','confirmed','preparing','ready_for_pickup','out_for_delivery','completed','cancelled')),
  created_at timestamptz default now()
);

create table if not exists settings (
  key text primary key,
  value text
);

-- Lock the tables. The website talks to them only through its server routes
-- (service role key), so no public policies are created on purpose.
alter table products enable row level security;
alter table orders enable row level security;
alter table settings enable row level security;

-- Public bucket for product photos. Uploads happen server side after the admin check.
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Starting menu (prices supplied by the business).
insert into products (id, name, description, category, price, image_url, featured, best_seller, allow_extras, sizes, sort_order) values
('jollof-chicken','Jollof Rice with Chicken','Our jollof rice served with chicken.','rice',4000,'/images/jollof-chicken.jpg',true,true,true,'[]',1),
('jollof-turkey','Jollof Rice with Turkey','Our jollof rice served with turkey.','rice',5500,'/images/jollof-turkey.jpg',true,false,true,'[]',2),
('grilled-turkey','Grilled Turkey','Grilled turkey. Choose Big or Small.','grills',3000,'/images/grilled-turkey.jpg',true,true,true,'[{"name":"Big","price":4000},{"name":"Small","price":3000}]',3),
('grilled-chicken','Grilled Chicken','Grilled chicken, fresh off the grill.','grills',3000,'/images/grilled-chicken.jpg',true,false,true,'[]',4),
('chicken-chips','Chicken and Chips','Chicken served with chips.','special',4500,'/images/chicken-chips.jpg',true,true,true,'[]',5),
('plantain','Plantain','Fried plantain. Order alone or add to a meal.','sides',500,'/images/plantain.jpg',false,false,false,'[]',6),
('fries','Fries','Fries. Order alone or add to a meal.','sides',1000,'/images/fries.jpg',false,false,false,'[]',7),
('fried-yam','Fried Yam','Fried yam. Order alone or add to a meal.','sides',1000,'/images/fried-yam.jpg',false,false,false,'[]',8)
on conflict (id) do nothing;
