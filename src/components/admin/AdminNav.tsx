"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/admin/actions";

const LINKS = [
  ["/admin", "Dashboard"],
  ["/admin/products", "Products"],
  ["/admin/orders", "Orders"],
  ["/admin/restocks", "Restocks"],
  ["/admin/lookbook", "Lookbook"],
  ["/admin/homepage", "Homepage"],
  ["/admin/settings", "Settings"],
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <header className="lg:w-60 shrink-0 bg-card border-b lg:border-b-0 lg:border-r border-border lg:min-h-screen">
      <div className="lg:sticky lg:top-0 p-4 lg:p-6 flex flex-col gap-4 lg:gap-8">
        <div className="flex lg:flex-col justify-between gap-3">
          <span className="text-2xl font-black font-syne tracking-tighter text-white">FEGE <span className="text-primary">Admin</span></span>
          <div className="flex gap-4 text-base text-muted">
            <a href="/" target="_blank" className="hover:text-white">View shop</a>
            <form action={logout}><button className="hover:text-white">Log out</button></form>
          </div>
        </div>
        <nav className="flex lg:flex-col gap-1 overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0">
          {LINKS.map(([href, label]) => {
            const isActive = href === "/admin" ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={isActive ? "page" : undefined}
                className={`shrink-0 rounded-lg px-4 py-2.5 text-base font-semibold transition-colors ${isActive ? "bg-primary text-white" : "text-muted hover:text-white hover:bg-neutral-800"}`}>
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
