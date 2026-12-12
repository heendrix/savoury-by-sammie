"use client";
import { useCallback, useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/menu";
import { money } from "@/lib/format";

const STATUSES = [
  ["pending", "Pending"], ["confirmed", "Confirmed"], ["preparing", "Preparing"], ["ready_for_pickup", "Ready for pickup"],
  ["out_for_delivery", "Out for delivery"], ["completed", "Completed"], ["cancelled", "Cancelled"],
];
const label = (s) => STATUSES.find((x) => x[0] === s)?.[1] || s;

async function api(url, opts) {
  const res = await fetch(url, { ...opts, headers: { "Content-Type": "application/json", ...(opts?.headers || {}) } });
  const d = await res.json().catch(() => ({}));
  if (res.status === 401) { window.location.href = "/admin/login"; throw new Error("Signed out"); }
  if (!res.ok) throw new Error(d.error || "Request failed");
  return d;
}

const EMPTY = { name: "", description: "", category: "rice", price: "", image_url: "", featured: false, best_seller: false, available: true, allow_extras: false, sizes: [] };

function ProductForm({ initial, onSaved, onCancel }) {
  const [p, setP] = useState({ ...EMPTY, ...initial, price: initial?.price ?? "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k, v) => setP((c) => ({ ...c, [k]: v }));

  async function upload(file) {
    if (!file) return;
    setErr(""); setBusy(true);
    try {
      const fd = new FormData(); fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      set("image_url", d.url);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }
  async function save(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      await api("/api/admin/products", { method: p.id ? "PUT" : "POST", body: JSON.stringify(p) });
      onSaved();
    } catch (e2) { setErr(e2.message); setBusy(false); }
  }
  const sizes = p.sizes || [];
  return (
    <form onSubmit={save} className="space-y-4 rounded-2xl border border-line bg-white p-5">
      <h3 className="font-serif text-2xl text-magenta">{p.id ? "Edit item" : "Add a new item"}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Name</label><input className="input" value={p.name} onChange={(e) => set("name", e.target.value)} required /></div>
        <div><label className="label">Category</label><select className="input" value={p.category} onChange={(e) => set("category", e.target.value)}>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
        <div className="sm:col-span-2"><label className="label">Description</label><textarea rows={2} className="input" value={p.description} onChange={(e) => set("description", e.target.value)} /></div>
        <div><label className="label">Price (naira){sizes.length ? " (set by sizes)" : ""}</label><input type="number" min="0" className="input" value={sizes.length ? Math.min(...sizes.map((s) => Number(s.price) || 0)) : p.price} onChange={(e) => set("price", e.target.value)} disabled={sizes.length > 0} required={!sizes.length} /></div>
        <div>
          <label className="label">Photo</label>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => upload(e.target.files?.[0])} className="block w-full text-sm" />
          {p.image_url && <img src={p.image_url} alt="" className="mt-2 h-20 w-20 rounded-xl object-cover" />}
        </div>
      </div>

      <div>
        <label className="label">Sizes (optional, for example Big and Small)</label>
        {sizes.map((s, i) => (
          <div key={i} className="mb-2 flex gap-2">
            <input className="input" placeholder="Size name" value={s.name} onChange={(e) => set("sizes", sizes.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
            <input className="input" type="number" min="0" placeholder="Price" value={s.price} onChange={(e) => set("sizes", sizes.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))} />
            <button type="button" onClick={() => set("sizes", sizes.filter((_, j) => j !== i))} className="btn btn-ghost !px-4">Remove</button>
          </div>
        ))}
        <button type="button" onClick={() => set("sizes", [...sizes, { name: "", price: "" }])} className="btn btn-ghost">Add a size</button>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {[["featured", "Featured on homepage"], ["best_seller", "Best seller"], ["allow_extras", "Customers can add extras"], ["available", "Available to order"]].map(([k, l]) => (
          <label key={k} className="flex min-h-[44px] items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-magenta" checked={!!p[k]} onChange={(e) => set(k, e.target.checked)} />{l}</label>
        ))}
      </div>
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
      <div className="flex gap-3"><button disabled={busy} className="btn btn-primary">{busy ? "Saving..." : "Save item"}</button><button type="button" onClick={onCancel} className="btn btn-ghost">Cancel</button></div>
    </form>
  );
}

function Products() {
  const [list, setList] = useState(null); const [edit, setEdit] = useState(null); const [err, setErr] = useState("");
  const load = useCallback(() => api("/api/admin/products").then((d) => setList(d.products)).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  async function del(p) {
    if (!confirm(`Delete ${p.name}? This cannot be undone. To hide it instead, untick "Available to order".`)) return;
    try { await api(`/api/admin/products?id=${encodeURIComponent(p.id)}`, { method: "DELETE" }); load(); } catch (e) { setErr(e.message); }
  }
  if (edit) return <ProductForm initial={edit === "new" ? null : edit} onSaved={() => { setEdit(null); load(); }} onCancel={() => setEdit(null)} />;
  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><p className="text-sm text-muted">{list ? `${list.length} items` : "Loading..."}</p><button onClick={() => setEdit("new")} className="btn btn-primary">Add item</button></div>
      {err && <p role="alert" className="mb-3 text-sm text-red-700">{err}</p>}
      <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
        {(list || []).map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3 p-4">
            {p.image_url ? <img src={p.image_url} alt="" className="h-14 w-14 rounded-xl object-cover" /> : <div className="h-14 w-14 rounded-xl bg-blush" />}
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{p.name} {!p.available && <span className="ml-1 rounded-full bg-line px-2 py-0.5 text-xs">Unavailable</span>}{p.featured && <span className="ml-1 rounded-full bg-blush px-2 py-0.5 text-xs text-magenta">Featured</span>}</p>
              <p className="text-sm text-muted">{CATEGORIES.find((c) => c.slug === p.category)?.name} | {p.sizes?.length ? p.sizes.map((s) => `${s.name} ${money(s.price)}`).join(", ") : money(p.price)}</p>
            </div>
            <button onClick={() => setEdit(p)} className="btn btn-ghost !px-4">Edit</button>
            <button onClick={() => del(p)} className="btn btn-ghost !px-4">Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Orders() {
  const [orders, setOrders] = useState(null); const [err, setErr] = useState("");
  const load = useCallback(() => api("/api/admin/orders").then((d) => setOrders(d.orders)).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  async function setStatus(id, status) {
    try { await api("/api/admin/orders", { method: "PATCH", body: JSON.stringify({ id, status }) }); setOrders((c) => c.map((o) => (o.id === id ? { ...o, status } : o))); } catch (e) { setErr(e.message); }
  }
  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><p className="text-sm text-muted">{orders ? `${orders.length} orders` : "Loading..."}</p><button onClick={load} className="btn btn-ghost">Refresh</button></div>
      {err && <p role="alert" className="mb-3 text-sm text-red-700">{err}</p>}
      {orders && orders.length === 0 && <p className="rounded-2xl border border-line bg-white p-6 text-muted">No orders yet. They will appear here as customers order.</p>}
      <div className="space-y-4">
        {(orders || []).map((o) => (
          <article key={o.id} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="font-semibold">{o.customer_name} <span className="font-normal text-muted">| {o.phone}</span></p><p className="text-xs text-muted">{o.reference} | {new Date(o.created_at).toLocaleString("en-NG")}</p></div>
              <div className="text-right"><p className="text-lg font-semibold">{money(o.total)}</p>
                <p className={`text-xs font-semibold ${o.payment_status === "paid" ? "text-green-700" : o.payment_status === "failed" ? "text-red-700" : "text-muted"}`}>{o.payment_method === "paystack" ? `Paystack: ${o.payment_status}` : "WhatsApp order"}</p></div>
            </div>
            <ul className="mt-3 text-sm">
              {o.items.map((l, i) => (<li key={i}>{l.qty} x {l.name}{l.size ? ` (${l.size})` : ""} {l.extras?.length ? <span className="text-muted">+ {l.extras.map((e) => e.name).join(", ")}</span> : null} <span className="text-muted">{money(l.lineTotal)}</span></li>))}
            </ul>
            <p className="mt-2 text-sm text-muted">{o.fulfilment === "delivery" ? `Delivery to: ${o.address}` : "Pickup"}{o.delivery_fee ? ` | Delivery fee ${money(o.delivery_fee)}` : ""}{o.email ? ` | ${o.email}` : ""}</p>
            {o.notes && <p className="mt-1 text-sm">Notes: {o.notes}</p>}
            <div className="mt-3 flex items-center gap-2"><label className="text-sm font-medium" htmlFor={"s" + o.id}>Status</label>
              <select id={"s" + o.id} className="input !w-auto !py-2" value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>{STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              <span className="text-xs text-muted">Now: {label(o.status)}</span></div>
          </article>
        ))}
      </div>
    </div>
  );
}

const FIELDS = [
  ["whatsapp_number", "WhatsApp number (international, e.g. 2347066747934)", "text"],
  ["tiktok_url", "TikTok profile link (https://...)", "text"],
  ["business_info", "Business information (shown in Our Story)", "textarea"],
  ["tagline", "Tagline", "text"],
  ["delivery_fee", "Delivery fee in naira (leave empty until you decide)", "number"],
  ["delivery_window", "Typical delivery time", "text"],
  ["pickup_info", "Pickup instructions or address", "textarea"],
];
function Settings() {
  const [s, setS] = useState(null); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { api("/api/admin/settings").then((d) => setS(d.settings)).catch((e) => setMsg(e.message)); }, []);
  async function save(e) {
    e.preventDefault(); setBusy(true); setMsg("");
    try { await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(s) }); setMsg("Saved."); } catch (e2) { setMsg(e2.message); } finally { setBusy(false); }
  }
  if (!s) return <p className="text-muted">{msg || "Loading..."}</p>;
  return (
    <form onSubmit={save} className="space-y-4 rounded-2xl border border-line bg-white p-5">
      {FIELDS.map(([k, l, t]) => (
        <div key={k}><label className="label" htmlFor={k}>{l}</label>
          {t === "textarea" ? <textarea id={k} rows={2} className="input" value={s[k] || ""} onChange={(e) => setS({ ...s, [k]: e.target.value })} /> : <input id={k} type={t} min={t === "number" ? 0 : undefined} className="input" value={s[k] || ""} onChange={(e) => setS({ ...s, [k]: e.target.value })} />}
        </div>
      ))}
      <p className="text-xs text-muted">Online payment is switched off. Customers order through WhatsApp.</p>
      {msg && <p role="status" className="text-sm">{msg}</p>}
      <button disabled={busy} className="btn btn-primary">{busy ? "Saving..." : "Save settings"}</button>
    </form>
  );
}

export default function AdminDashboard({ email }) {
  const [tab, setTab] = useState("orders");
  async function logout() { await fetch("/api/admin/logout", { method: "POST" }); window.location.href = "/admin/login"; }
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="font-serif text-5xl text-magenta">Dashboard</h1><p className="text-sm text-muted">{email}</p></div>
        <button onClick={logout} className="btn btn-ghost">Sign out</button>
      </div>
      <div className="mt-6 flex gap-2" role="tablist">
        {[["orders", "Orders"], ["products", "Products"], ["settings", "Settings"]].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`min-h-[44px] rounded-full border px-5 text-sm font-medium ${tab === k ? "border-magenta bg-magenta text-white" : "border-line hover:bg-blush"}`}>{l}</button>
        ))}
      </div>
      <div className="mt-6">{tab === "orders" ? <Orders /> : tab === "products" ? <Products /> : <Settings />}</div>
    </div>
  );
}
