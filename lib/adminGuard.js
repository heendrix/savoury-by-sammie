import { NextResponse } from "next/server";
import { getAdmin } from "./auth";
import { adminDb } from "./supabase";

// Every admin API route calls this first. Returns { db } on success or { res } to return immediately.
export async function guard() {
  const email = await getAdmin();
  if (!email) return { res: NextResponse.json({ error: "Please sign in again." }, { status: 401 }) };
  const db = adminDb();
  if (!db) return { res: NextResponse.json({ error: "Database is not connected." }, { status: 503 }) };
  return { db, email };
}
