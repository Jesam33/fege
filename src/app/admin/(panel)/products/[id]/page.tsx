import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin/auth";
import { fetchProducts } from "@/lib/data";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const db = await requireAdmin();
  const { id } = await params;
  const product = (await fetchProducts(db)).find((p) => p.id === id);
  if (!product) notFound();
  return (
    <>
      <h1 className="text-3xl font-bold text-white">Edit piece</h1>
      <ProductForm product={product} />
    </>
  );
}
