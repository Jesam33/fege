import Link from "next/link";
import ProductRow from "@/components/admin/ProductRow";
import { requireAdmin } from "@/lib/admin/auth";
import { fetchProducts } from "@/lib/data";

export default async function ProductsPage() {
  const products = await fetchProducts(await requireAdmin());
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Products</h1>
          <p className="text-base text-muted mt-1">The shop shows pieces in this order. Switches save straight away.</p>
        </div>
        <Link href="/admin/products/new" className="rounded-lg bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 text-base">Add a piece</Link>
      </div>
      {products.length === 0 && <p className="text-base text-muted">No products yet. Add your first piece.</p>}
      <ul className="flex flex-col gap-3">
        {products.map((product, i) => (
          <ProductRow key={product.id} product={product} isFirst={i === 0} isLast={i === products.length - 1} />
        ))}
      </ul>
    </>
  );
}
