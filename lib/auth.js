import { cookies } from "next/headers";
import { adminDb } from "./supabase";

export const ADMIN_COOKIE = "sbs_admin";

export function adminEmails() {
  return (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}

// Returns the admin's email if the request carries a valid Supabase session for an allowed admin.
export async function getAdmin() {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  const db = adminDb();
  if (!token || !db) return null;
  const { data, error } = await db.auth.getUser(token);
  if (error || !data?.user?.email) return null;
  const email = data.user.email.toLowerCase();
  return adminEmails().includes(email) ? email : null;
}
