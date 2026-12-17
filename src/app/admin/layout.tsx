import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | FEGE",
  robots: { index: false, follow: false },
};

// Admin screens always show live data.
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
