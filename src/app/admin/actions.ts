"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "@/lib/admin/auth";
import { InputError, parseGalleryItem, parseProduct, parseSettings, sniffImage } from "@/lib/admin/validate";
import { fetchSettings } from "@/lib/data";
import { MEDIA_PREFIX, isSupabaseConfigured } from "@/lib/supabase/env";
import { createSessionClient } from "@/lib/supabase/server";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";

export type Result = { error?: string };

const GENERIC = "That didn't save. Check your connection and try again.";

/** Checks the caller is an admin, runs the change, then refreshes the live shop. */
async function change(work: (db: SupabaseClient) => Promise<void>): Promise<Result> {
  const db = await requireAdmin();
  try {
    await work(db);
  } catch (e) {
    if (e instanceof InputError) return { error: e.message };
    console.error("Admin action failed:", e);
    return { error: GENERIC };
  }
  revalidatePath("/", "layout");
  return {};
}

type DbResult = { data?: unknown; error: { message: string } | null };

function ok({ error }: DbResult) {
  if (error) throw new Error(error.message);
}

/** For updates/deletes with .select(): no rows back means it was already removed. */
function okRow({ data, error }: DbResult) {
  ok({ error });
  if (!Array.isArray(data) || data.length === 0) throw new InputError("This item no longer exists. Refresh the page.");
}

function str(value: unknown): string {
  if (typeof value !== "string" || !value || value.length > 100) throw new InputError(GENERIC);
  return value;
}

// Login -----------------------------------------------------------------------

export async function login(_: Result, form: FormData): Promise<Result> {
  if (!isSupabaseConfigured) return { error: "Supabase isn't connected yet." };
  const email = form.get("email");
  const password = form.get("password");
  if (typeof email !== "string" || typeof password !== "string") return { error: "Enter your email and password." };

  const db = await createSessionClient();
  const { error } = await db.auth.signInWithPassword({ email: email.trim(), password });
  if (error) {
    if (error.status === 429) return { error: "Too many tries. Wait a few minutes and try again." };
    if (error.code === "email_not_confirmed") return { error: "This login hasn't been confirmed yet. Confirm the user in Supabase, then try again." };
    if (error.status === 400) return { error: "Wrong email or password." };
    console.error("Login failed:", error.message);
    return { error: "Login isn't responding right now. Try again shortly." };
  }
  const { data: isAdmin } = await db.rpc("is_admin");
  if (isAdmin !== true) {
    await db.auth.signOut({ scope: "local" });
    return { error: "This account doesn't have admin access." };
  }
  redirect("/admin");
}

export async function logout() {
  if (isSupabaseConfigured) await (await createSessionClient()).auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

// Photos ----------------------------------------------------------------------

export async function uploadImage(form: FormData): Promise<{ url?: string; error?: string }> {
  const db = await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a photo." };
  if (file.size > 4_000_000) return { error: "That photo is too big." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniffImage(bytes);
  if (!kind) return { error: "Use a JPG, PNG or WebP photo." };

  const name = `${randomUUID()}.${kind.ext}`;
  const { error } = await db.storage.from("media").upload(name, bytes, { contentType: kind.type, cacheControl: "31536000" });
  if (error) {
    console.error("Upload failed:", error.message);
    return { error: "The photo didn't upload. Try again." };
  }
  return { url: MEDIA_PREFIX + name };
}

// Products --------------------------------------------------------------------

async function topSortOrder(db: SupabaseClient, table: "products" | "gallery_items") {
  const { data, error } = await db.from(table).select("sort_order").order("sort_order").limit(1);
  ok({ error });
  return (data?.[0]?.sort_order ?? 1) - 1;
}

export async function saveProduct(id: string | null, input: unknown): Promise<Result> {
  return change(async (db) => {
    const p = parseProduct(input);
    const row = {
      name: p.name, price: p.price, category: p.category,
      image_url: p.imageUrl, image_position: p.imagePosition,
      variants: p.variants, spotlight: p.spotlight,
      is_sold_out: p.isSoldOut, is_new: p.isNew, is_featured: p.isFeatured, is_published: p.isPublished,
    };
    if (id === null) ok(await db.from("products").insert({ ...row, sort_order: await topSortOrder(db, "products") }));
    else okRow(await db.from("products").update(row).eq("id", str(id)).select("id"));
  });
}

const FLAGS = { isSoldOut: "is_sold_out", isNew: "is_new", isFeatured: "is_featured", isPublished: "is_published" } as const;
export type ProductFlag = keyof typeof FLAGS;

export async function setProductFlag(id: string, flag: ProductFlag, value: boolean): Promise<Result> {
  return change(async (db) => {
    if (!Object.hasOwn(FLAGS, flag)) throw new InputError(GENERIC);
    okRow(await db.from("products").update({ [FLAGS[flag]]: value === true }).eq("id", str(id)).select("id"));
  });
}

export async function deleteProduct(id: string): Promise<Result> {
  return change(async (db) => okRow(await db.from("products").delete().eq("id", str(id)).select("id")));
}

/** Moves an item one place up (-1) or down (1). */
async function move(db: SupabaseClient, table: "products" | "gallery_items", id: string, step: number) {
  const { data, error } = await db.from(table).select("id").order("sort_order").order("id");
  ok({ error });
  const ids = (data ?? []).map((r) => r.id as string);
  const from = ids.indexOf(str(id));
  const to = from + (step < 0 ? -1 : 1);
  if (from < 0 || to < 0 || to >= ids.length) return;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  ok(await db.rpc(table === "products" ? "reorder_products" : "reorder_gallery", { p_ids: ids }));
}

export async function moveProduct(id: string, step: number): Promise<Result> {
  return change((db) => move(db, "products", id, step));
}

// Lookbook --------------------------------------------------------------------

export async function saveGalleryItem(id: string | null, input: unknown): Promise<Result> {
  return change(async (db) => {
    const g = parseGalleryItem(input);
    const row = {
      image_url: g.imageUrl, tag: g.tag, code: g.code, coordinates: g.coordinates,
      is_wide: g.isWide, is_published: g.isPublished,
    };
    if (id === null) ok(await db.from("gallery_items").insert({ ...row, sort_order: await topSortOrder(db, "gallery_items") }));
    else okRow(await db.from("gallery_items").update(row).eq("id", str(id)).select("id"));
  });
}

export async function deleteGalleryItem(id: string): Promise<Result> {
  return change(async (db) => okRow(await db.from("gallery_items").delete().eq("id", str(id)).select("id")));
}

export async function moveGalleryItem(id: string, step: number): Promise<Result> {
  return change((db) => move(db, "gallery_items", id, step));
}

// Homepage text and settings --------------------------------------------------

export async function saveSettings(input: unknown): Promise<Result> {
  return change(async (db) => {
    const data = { ...(await fetchSettings(db)), ...parseSettings(input) };
    ok(await db.from("site_settings").upsert({ id: 1, data }));
  });
}

// Orders and restock requests -------------------------------------------------

export async function setOrderStatus(id: string, status: OrderStatus): Promise<Result> {
  return change(async (db) => {
    if (!ORDER_STATUSES.includes(status)) throw new InputError(GENERIC);
    okRow(await db.from("orders").update({ status }).eq("id", str(id)).select("id"));
  });
}

export async function saveOrderNote(id: string, note: string): Promise<Result> {
  return change(async (db) => {
    if (typeof note !== "string" || note.length > 1000) throw new InputError("Keep the note under 1000 characters.");
    okRow(await db.from("orders").update({ note }).eq("id", str(id)).select("id"));
  });
}

export async function deleteOrder(id: string): Promise<Result> {
  return change(async (db) => okRow(await db.from("orders").delete().eq("id", str(id)).select("id")));
}

/** Marks every open request for one product (matched by name) as dealt with. */
export async function handleRestocks(productName: string): Promise<Result> {
  return change(async (db) => {
    if (typeof productName !== "string") throw new InputError(GENERIC);
    ok(await db.from("restock_requests").update({ is_handled: true }).eq("product_name", productName).eq("is_handled", false));
  });
}
