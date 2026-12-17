import "server-only";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_SETTINGS, SEED_GALLERY, SEED_PRODUCTS } from "@/data/seed";
import { isSupabaseConfigured } from "./supabase/env";
import { createPublicClient } from "./supabase/server";
import type { GalleryItem, Product, SiteSettings } from "./types";

// A database error throws on purpose: Next.js then keeps serving the last good
// copy of the page instead of publishing an empty shop.

interface ProductRow {
  id: string; name: string; price: number | string; category: string;
  image_url: string; image_position: string;
  variants: Product["variants"]; spotlight: Product["spotlight"];
  is_sold_out: boolean; is_new: boolean; is_featured: boolean; is_published: boolean;
}

interface GalleryRow {
  id: string; image_url: string; tag: string; code: string; coordinates: string;
  is_wide: boolean; is_published: boolean;
}

export async function fetchProducts(db: SupabaseClient): Promise<Product[]> {
  const { data, error } = await db.from("products").select("*").order("sort_order").order("id");
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return (data as ProductRow[]).map((r) => ({
    id: r.id,
    name: r.name,
    price: Number(r.price),
    category: r.category,
    imageUrl: r.image_url,
    imagePosition: r.image_position,
    variants: r.variants,
    spotlight: r.spotlight,
    isSoldOut: r.is_sold_out,
    isNew: r.is_new,
    isFeatured: r.is_featured,
    isPublished: r.is_published,
  }));
}

export async function fetchGallery(db: SupabaseClient): Promise<GalleryItem[]> {
  const { data, error } = await db.from("gallery_items").select("*").order("sort_order").order("id");
  if (error) throw new Error(`Could not load the lookbook: ${error.message}`);
  return (data as GalleryRow[]).map((r) => ({
    id: r.id,
    imageUrl: r.image_url,
    tag: r.tag,
    code: r.code,
    coordinates: r.coordinates,
    isWide: r.is_wide,
    isPublished: r.is_published,
  }));
}

export async function fetchSettings(db: SupabaseClient): Promise<SiteSettings> {
  const { data, error } = await db.from("site_settings").select("data").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Could not load settings: ${error.message}`);
  return { ...DEFAULT_SETTINGS, ...(data?.data as Partial<SiteSettings> | undefined) };
}

export const getProducts = cache(async () =>
  isSupabaseConfigured ? fetchProducts(createPublicClient()) : SEED_PRODUCTS
);
export const getGallery = cache(async () =>
  isSupabaseConfigured ? fetchGallery(createPublicClient()) : SEED_GALLERY
);
export const getSettings = cache(async () =>
  isSupabaseConfigured ? fetchSettings(createPublicClient()) : DEFAULT_SETTINGS
);
