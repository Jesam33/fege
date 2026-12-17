import ProductForm from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin/auth";

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <>
      <h1 className="text-3xl font-bold text-white">Add a piece</h1>
      <ProductForm product={null} />
    </>
  );
}
