import HandleRestockButton from "@/components/admin/HandleRestockButton";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDate } from "@/lib/admin/format";
import type { RestockRequest } from "@/lib/types";

export default async function RestocksPage() {
  const db = await requireAdmin();
  const { data, error } = await db.from("restock_requests").select("*").eq("is_handled", false).order("created_at", { ascending: false }).limit(1000);
  if (error) throw new Error(error.message);

  // Newest first, so the first row seen for a product is its latest request.
  const groups = new Map<string, { count: number; latest: string }>();
  for (const request of data as RestockRequest[]) {
    const group = groups.get(request.product_name);
    if (group) group.count++;
    else groups.set(request.product_name, { count: 1, latest: request.created_at });
  }
  const rows = [...groups].sort((a, b) => b[1].count - a[1].count);

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold text-white">Restock requests</h1>
        <p className="text-base text-muted mt-1">How many times customers tapped Request Restock. Their names and numbers are in your WhatsApp chats.</p>
      </div>
      {rows.length === 0 && <p className="text-base text-muted">No open requests.</p>}
      <ul className="flex flex-col gap-3">
        {rows.map(([name, group]) => (
          <li key={name} className="bg-card border border-border rounded-xl p-5 flex flex-wrap items-center gap-4">
            <span className="text-3xl font-bold text-primary min-w-12">{group.count}</span>
            <div className="flex-1 min-w-48">
              <h2 className="text-lg font-bold text-white">{name}</h2>
              <span className="text-base text-muted">Latest: {formatDate(group.latest)}</span>
            </div>
            <HandleRestockButton productName={name} />
          </li>
        ))}
      </ul>
    </>
  );
}
