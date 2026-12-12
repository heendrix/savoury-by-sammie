import { NextResponse } from "next/server";
import { authClient } from "@/lib/supabase";
import { adminEmails, ADMIN_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const { email, password } = await req.json().catch(() => ({}));
  const client = authClient();
  if (!client) return NextResponse.json({ error: "Supabase is not configured yet." }, { status: 503 });
  const e = String(email || "").trim().toLowerCase();
  if (!e || !password) return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });

  const { data, error } = await client.auth.signInWithPassword({ email: e, password });
  // Same message for a wrong password and a non-admin account, so the form leaks nothing.
  if (error || !data.session || !adminEmails().includes(e)) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, data.session.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.max(60, data.session.expires_in || 3600),
  });
  return res;
}
