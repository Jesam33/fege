import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSessionClient } from "@/lib/supabase/server";

/**
 * Every admin page and action must call this. Returns a client that acts as the
 * signed-in admin, so the database rules are a second lock behind this one.
 */
export const requireAdmin = cache(async () => {
  if (!isSupabaseConfigured) redirect("/admin/login");
  const db = await createSessionClient();
  const { data } = await db.auth.getUser();
  if (!data.user) redirect("/admin/login");
  const { data: isAdmin } = await db.rpc("is_admin");
  if (isAdmin !== true) redirect("/admin/login");
  return db;
});
