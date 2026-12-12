import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/supabase";
import AdminDashboard from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin | Savoury by Sammie", robots: { index: false } };

export default async function AdminPage() {
  if (!dbConfigured()) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20">
        <h1 className="font-serif text-4xl text-magenta">Admin is not connected yet</h1>
        <p className="mt-3 text-muted">Add the Supabase variables from <code>.env.example</code> and run <code>supabase/schema.sql</code>, then reload this page.</p>
      </div>
    );
  }
  const email = await getAdmin();
  if (!email) redirect("/admin/login");
  return <AdminDashboard email={email} />;
}
