"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useShop } from "@/context/ShopContext";
import type { Product } from "@/lib/types";

interface CartLine {
  productId: string;
  variant: string | null;
  quantity: number;
}

export interface CartItem extends CartLine {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (productId: string, variant: string | null, quantity: number) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = "fege_cart";

// The homepage used to list some products under a second id.
const OLD_IDS: Record<string, string> = { f8: "c12", f1: "c1", f2: "c2", f7: "c11", f5: "c9", f6: "c10" };

const lineId = (line: CartLine) => (line.variant ? `${line.productId}::${line.variant}` : line.productId);

function readSavedCart(): CartLine[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(saved)) return [];
    return saved.flatMap((item) => {
      const productId = item?.productId ?? OLD_IDS[item?.id] ?? item?.id;
      const quantity = Math.floor(Number(item?.quantity));
      if (typeof productId !== "string" || !(quantity > 0)) return [];
      return [{ productId, variant: typeof item.variant === "string" ? item.variant : null, quantity }];
    });
  } catch {
    return [];
  }
}

// Names and prices always come from the live catalogue, so a bag saved last week
// can't check out at an old price. Pieces that are gone or sold out drop off.
function toItem(line: CartLine, products: Product[]): CartItem[] {
  const product = products.find((p) => p.id === line.productId);
  if (!product || product.isSoldOut) return [];
  const variant = product.variants.find((v) => v.label === line.variant);
  if (line.variant ? !variant : product.variants.length > 0) return [];
  return [{
    ...line,
    id: lineId(line),
    name: variant ? `${product.name} — ${variant.label}` : product.name,
    price: product.price,
    imageUrl: variant?.imageUrl || product.imageUrl,
  }];
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { products } = useShop();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load cart from localStorage on mount (it isn't available during server rendering)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLines(readSavedCart());
  }, []);

  const saveCart = (newLines: CartLine[]) => {
    setLines(newLines);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newLines));
  };

  const addToCart = (productId: string, variant: string | null, quantity: number) => {
    const added = { productId, variant, quantity };
    const exists = lines.some((l) => lineId(l) === lineId(added));
    saveCart(
      exists
        ? lines.map((l) => (lineId(l) === lineId(added) ? { ...l, quantity: Math.min(999, l.quantity + quantity) } : l))
        : [...lines, added]
    );
    setIsCartOpen(true); // Open the cart drawer automatically on add
  };

  const removeFromCart = (id: string) => saveCart(lines.filter((l) => lineId(l) !== id));

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) return removeFromCart(id);
    saveCart(lines.map((l) => (lineId(l) === id ? { ...l, quantity: Math.min(999, quantity) } : l)));
  };

  const clearCart = () => saveCart([]);

  const cart = lines.flatMap((line) => toItem(line, products));
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, cartTotal, isCartOpen, setIsCartOpen }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
