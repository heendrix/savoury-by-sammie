"use client";
import { useState } from "react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const d = await res.json().catch(() => ({}));
    if (res.ok) window.location.href = "/admin"; else { setError(d.error || "Could not sign in."); setBusy(false); }
  }
  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <h1 className="font-serif text-5xl text-magenta">Admin sign in</h1>
      <form onSubmit={submit} className="mt-8 space-y-5">
        <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required /></div>
        <div><label className="label" htmlFor="p">Password</label><input id="p" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="btn btn-primary w-full">{busy ? "Signing in..." : "Sign in"}</button>
      </form>
    </div>
  );
}
