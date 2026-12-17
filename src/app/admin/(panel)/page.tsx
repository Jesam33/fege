import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";

interface Stats {
  orders: number;
  pending: number;
  sales: number;
  sales_30d: number;
  restocks: number;
  top: { name: string; quantity: number }[];
}

export default async function DashboardPage() {
  const db = await requireAdmin();
  const { data, error } = await db.rpc("admin_stats");
  if (error) throw new Error(error.message);
  const stats = data as Stats;

  const tiles = [
    { label: "Orders to confirm", value: stats.pending, href: "/admin/orders?status=pending" },
    { label: "Confirmed sales, last 30 days", value: `₦${Number(stats.sales_30d).toLocaleString()}K`, href: "/admin/orders?status=paid" },
    { label: "Confirmed sales, all time", value: `₦${Number(stats.sales).toLocaleString()}K`, href: "/admin/orders" },
    { label: "Open restock requests", value: stats.restocks, href: "/admin/restocks" },
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <Link href="/admin/products/new" className="rounded-lg bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 text-base">Add a piece</Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {tiles.map((tile) => (
          <Link key={tile.label} href={tile.href} className="bg-card border border-border hover:border-neutral-500 rounded-xl p-6 flex flex-col gap-2 transition-colors">
            <span className="text-base text-muted">{tile.label}</span>
            <span className="text-4xl font-bold text-white">{tile.value}</span>
          </Link>
        ))}
      </div>
      <section className="bg-card border border-border rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-1">Most wanted pieces</h2>
        <p className="text-base text-muted mb-4">Quantity across all {stats.orders} orders that weren&apos;t cancelled, including ones you haven&apos;t confirmed.</p>
        {stats.top.length === 0 && <p className="text-base text-muted">Nothing yet. Orders appear here once customers tap WhatsApp checkout.</p>}
        <ol className="flex flex-col divide-y divide-border">
          {stats.top.map((item) => (
            <li key={item.name} className="flex justify-between gap-4 py-3 text-base text-white">
              <span>{item.name}</span><span className="font-bold">{item.quantity}</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
