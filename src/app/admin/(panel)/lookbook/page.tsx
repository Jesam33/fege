import GalleryEditor from "@/components/admin/GalleryEditor";
import { requireAdmin } from "@/lib/admin/auth";
import { fetchGallery } from "@/lib/data";

export default async function LookbookPage() {
  const items = await fetchGallery(await requireAdmin());
  return (
    <>
      <div>
        <h1 className="text-3xl font-bold text-white">Lookbook</h1>
        <p className="text-base text-muted mt-1">Photos on the Gallery page. Each row fits three squares, and a wide photo takes two.</p>
      </div>
      <GalleryEditor items={items} />
    </>
  );
}
