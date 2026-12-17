"use client";
import { createContext, useContext } from "react";
import type { Product, SiteSettings } from "@/lib/types";

interface Shop {
  products: Product[];
  settings: SiteSettings;
}

const ShopContext = createContext<Shop | undefined>(undefined);

export function ShopProvider({ products, settings, children }: Shop & { children: React.ReactNode }) {
  return <ShopContext.Provider value={{ products, settings }}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used within a ShopProvider");
  return context;
}

export function searchProducts(products: Product[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return products.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
}
