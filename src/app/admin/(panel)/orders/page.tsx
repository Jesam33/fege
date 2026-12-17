import Link from "next/link";
import OrderCard from "@/components/admin/OrderCard";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDate } from "@/lib/admin/format";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";

const PAGE_SIZE = 30;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const db = await requireAdmin();
  const params = await searchParams;
  const status = ORDER_STATUSES.find((s) => s === params.status);
  const page = Math.min(10000, Math.max(1, Math.floor(Number(params.page)) || 1));

  let query = db.from("orders").select("*").order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);
  // One extra row tells us whether there is another page.
  const { data, error } = await query.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  if (error) throw new Error(error.message);
  const orders = (data as Order[]).slice(0, PAGE_SIZE);

  const link = (s: OrderStatus | undefined, p = 1) => {
    const q = new URLSearchParams();
    if (s) q.set("status", s);
    if (p > 1) q.set("page", String(p));
    return `/admin/orders${q.size ? `?${q}` : ""}`;
  };

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold text-white">Orders</h1>
        <p className="text-base text-muted mt-1">Saved when a customer taps WhatsApp checkout. They may not have sent the message, so match the order ref with your chat before marking it paid.</p>
      </div>
      <nav className="flex gap-2 overflow-x-auto">
        {[undefined, ...ORDER_STATUSES].map((s) => (
          <Link key={s ?? "all"} href={link(s)} aria-current={s === status ? "page" : undefined}
            className={`shrink-0 capitalize rounded-full px-4 py-2 text-base border ${s === status ? "bg-white text-black border-white" : "border-border text-muted hover:text-white"}`}>
            {s ?? "All"}
          </Link>
        ))}
      </nav>
      {orders.length === 0 && <p className="text-base text-muted">No {status ?? ""} orders here.</p>}
      <ul className="flex flex-col gap-4">
        {orders.map((order) => <OrderCard key={order.id} order={order} date={formatDate(order.created_at)} />)}
      </ul>
      <div className="flex justify-between text-base text-white underline">
        {page > 1 ? <Link href={link(status, page - 1)}>Newer</Link> : <span />}
        {data.length > PAGE_SIZE && <Link href={link(status, page + 1)}>Older</Link>}
      </div>
    </>
  );
}
