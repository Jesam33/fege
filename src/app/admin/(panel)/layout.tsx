import AdminNav from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="flex-1 flex flex-col lg:flex-row">
      <AdminNav />
      <main className="flex-1 min-w-0 p-4 sm:p-8 lg:p-12">
        <div className="max-w-5xl mx-auto flex flex-col gap-8">{children}</div>
      </main>
    </div>
  );
}
