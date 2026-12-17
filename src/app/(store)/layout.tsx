import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/context/CartContext";
import { ShopProvider } from "@/context/ShopContext";
import { getProducts, getSettings } from "@/lib/data";

// Admin saves refresh the shop immediately; this hourly refresh is only a safety net.
export const revalidate = 3600;

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  return (
    <ShopProvider products={products} settings={settings}>
      <CartProvider>
        <Navbar />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
        <CartDrawer />
      </CartProvider>
    </ShopProvider>
  );
}
